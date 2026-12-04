// Agenten 4 und 5: Grafikdesigner und Video-Produzent. Übersetzen den Inhalt des Texters in die festen
// Layouts bzw. in eine Reel-Komposition und rendern sie. Hier entscheidet Code, nicht das Modell:
// Abstände, Positionen, Kamerawerte und Timing kommen aus dem Designsystem.
const path = require('path');
const { rendereReel } = require('./video/reel');

const KAMERA = {
  'push-in': { von: [1.04, 0, 0], nach: [1.16, 0, 0] }, 'pull-out': { von: [1.22, 0, 0], nach: [1.06, 0, 0] },
  'pan-links': { von: [1.16, 70, 0], nach: [1.16, -70, 0] }, 'pan-rechts': { von: [1.16, -70, 0], nach: [1.16, 70, 0] },
  drift: { von: [1.08, -18, 12], nach: [1.11, 18, -12] },
};
// Standard-Positionen der Textarten je Darstellung (y in px, innerhalb der Safe Zones)
const POS = {
  vollbild: { hook: 640, gross: 1060, zeile: 'unten', label: 'oben', zeit: 'oben', notiz: 1240, falsch: 560, richtig: 740 },
  breit: { hook: 300, gross: 330, zeile: 560, label: 'oben', zeit: 'oben', notiz: 600 },
  rahmen: { hook: 640, gross: 1300, zeile: 1310, label: 'oben', zeit: 'oben', notiz: 1300 },
  unscharf: { hook: 640, gross: 640, falsch: 560, richtig: 740, zeile: 1120, label: 'oben', zeit: 'oben', notiz: 1300 },
  ende: { abschluss: 720, label: 1080, zeile: 1000, gross: 720 },
  // Creator-Look: Kästen im oberen Drittel wie in der App, Untertitel unter der Bildmitte
  creator: { kasten: 360, untertitel: 1120 },
};

function foto(katalog, id) {
  const k = katalog.find(x => x.id === id);
  if (!k) throw new Error('Foto nicht im Katalog: ' + id);
  return k;
}

function reelPlan(inhalt, katalog) {
  const beat = 60 / inhalt.bpm;
  const creator = inhalt.look === 'creator';
  let rahmenNr = 0;
  const szenen = inhalt.szenen.map((sz, i) => {
    const dar = sz.darstellung;
    const k = dar !== 'ende' && sz.foto_id ? foto(katalog, sz.foto_id) : null;
    let kamera = KAMERA[sz.kamera] || KAMERA.drift;
    if (dar === 'rahmen') kamera = { von: [1.0, 0, 12], nach: [1.05, 0, -12] };
    if (dar === 'unscharf') kamera = { von: [1.05, 0, 0], nach: [1.12, 0, 0] };
    if (k?.typ === 'video' && dar === 'vollbild') kamera = { von: [1.02, 0, 0], nach: [1.07, 0, 0] }; // Clip bewegt sich selbst
    if (creator) kamera = { von: [1.0, 0, 0], nach: k?.typ === 'video' ? [1.0, 0, 0] : [1.04, 0, 0] }; // Handy: keine Kamerafahrt
    if (dar === 'breit') kamera = { ...kamera, von: [Math.min(kamera.von[0], 1.08), kamera.von[1] / 2, 0], nach: [Math.min(kamera.nach[0], 1.08), kamera.nach[1] / 2, 0] };
    return {
      dauer: +(sz.beats * beat).toFixed(3), darstellung: dar, rein: i === 0 ? 'schnitt' : sz.rein,
      drehung: dar === 'rahmen' ? [-1.5, 1.4, -2.4, 2.0, -0.8, 2.6][rahmenNr++ % 6] : undefined,
      medium: k ? { typ: k.typ === 'video' ? 'video' : 'foto', datei: k.datei, von: sz.von_s ?? k.von ?? 0, tempo: sz.tempo, fokus: [sz.fokus_x ?? .5, sz.fokus_y ?? .5] } : undefined,
      kamera, wackeln: k?.typ === 'video' ? 0 : creator ? 4 : dar === 'vollbild' || dar === 'breit' ? 5 : 2, dimmen: creator ? 0 : i === 0 ? .32 : .18,
      texte: (sz.texte || []).map(t => {
        const p = (creator && POS.creator[t.art]) || (POS[dar] || POS.vollbild)[t.art] || 'mitte';
        return { art: t.art, text: t.text, ab: i === 0 && ['hook', 'label', 'kasten'].includes(t.art) && !t.ab_beats ? (['hook', 'kasten'].includes(t.art) ? -0.3 : 0) : +(t.ab_beats * beat).toFixed(3),
          ...(typeof p === 'number' ? { y: p } : { pos: p }), ...(dar === 'ende' ? { ausrichtung: 'mitte' } : {}), ...(t.art === 'falsch' ? { strich: .75 } : {}) };
      }),
    };
  });
  return { bpm: inhalt.bpm, stimmung: inhalt.stimmung, look: inhalt.look, szenen };
}

const fokus = d => `${Math.round((d.fokus_x ?? .5) * 100)}% ${Math.round((d.fokus_y ?? .5) * 100)}%`;

async function produziere(renderer, brief, inhalt, katalog, basis) {
  if (brief.format === 'reel') {
    const plan = reelPlan(inhalt, katalog);
    const r = await rendereReel(renderer, plan, basis + '.mp4');
    return { medien: { typ: 'reel', video: r.video, cover: r.cover }, messung: { dauer: r.dauer, frames: r.messungen, zeitachse: r.zeitachse }, plan };
  }
  if (brief.format === 'karussell') {
    const folien = inhalt.folien, n = folien.length, bilder = [], messungen = [];
    let nr = 0;
    for (const [i, f] of folien.entries()) {
      const d = { ...f, fokus: fokus(f) };
      if (f.layout === 'lektion') { nr++; d.nummer = String(nr).padStart(2, '0'); d.seite = `${i + 1} / ${n}`; }
      if (f.layout === 'statement' && i === 0) d.swipe = 'Wischen';
      const datei = f.foto_id ? foto(katalog, f.foto_id).datei : null;
      const r = await renderer.feed(f.layout, d, datei, `${basis}-${i + 1}.jpg`);
      bilder.push(r.datei); messungen.push({ folie: i + 1, layout: f.layout, ...r.messung });
    }
    return { medien: { typ: 'karussell', bilder }, messung: { folien: messungen } };
  }
  const d = { ...inhalt, fokus: fokus(inhalt) };
  const r = await renderer.feed(inhalt.layout, d, foto(katalog, inhalt.foto_id).datei, basis + '.jpg');
  return { medien: { typ: 'bild', bild: r.datei }, messung: { folien: [{ folie: 1, layout: inhalt.layout, ...r.messung }] } };
}

module.exports = { produziere, reelPlan, KAMERA, POS };
