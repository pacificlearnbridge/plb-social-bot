// Agent 6: Unabhängige Qualitätskontrolle. Prüft das fertige Rendering in zwei Stufen:
//   1. technisch (Code, Messwerte aus dem Renderer, ffprobe/ffmpeg) – deterministisch, ohne Modell
//   2. visuell (Claude sieht die gerenderten Bilder bzw. Frames, bekommt Ton- und Schnittmessungen)
// Bestanden nur mit >= 90 Punkten und ohne Blocker.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync, spawnSync } = require('child_process');
const stderr = (cmd, a) => spawnSync(cmd, a, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).stderr || '';
const { frage, bildBlock, s, n, obj, arr } = require('./ki');
const { ROOT } = require('../util');
const { REEL_SICHER } = require('../design/marke');

const MAX = { professionalitaet: 20, marke: 15, authentizitaet: 15, hook: 15, storytelling: 10, technik: 10, originalitaet: 10, relevanz: 5 };
const SCHWELLE = 90;
const VERBOTEN = /\b(buchen|jetzt anmelden|angebot|unschlagbar|einzigartig|garantiert|traumurlaub|abenteuer deines lebens|tauch(e|t)? ein)\b/i;
const KOMMENTAR_CTA = /(kommentier|in die kommentare|schreib(t)? (uns )?(ein |\w+ )?(in die|unten)|schick (uns )?(eine )?dm|per dm)/i;

const probe = (f, args) => execFileSync('ffprobe', ['-v', 'error', ...args, '-of', 'json', path.resolve(ROOT, f)]).toString();
const woerter = t => t.split(/\s+/).filter(Boolean).length;

// ---------- Stufe 1: technische Prüfung ----------
function technisch(post, ergebnis, katalog) {
  const fehler = [], hinweise = [], m = ergebnis.messung;
  const blocker = t => fehler.push(t), warn = t => hinweise.push(t);

  // Caption
  const c = post.caption || '';
  const tags = (c.match(/#[\p{L}\p{N}_]+/gu) || []).length;
  if (tags < 3 || tags > 5) blocker(`Caption hat ${tags} Hashtags (erlaubt 3 bis 5)`);
  if ((c.match(/link in (der )?bio/gi) || []).length > 1) blocker('"Link in Bio" kommt mehr als einmal vor');
  if (VERBOTEN.test(c)) blocker(`Verbotenes Wort in der Caption: "${c.match(VERBOTEN)[0]}"`);
  if (KOMMENTAR_CTA.test(c)) blocker('Caption fordert zum Kommentieren oder zu DMs auf');
  const emojis = (c.match(/\p{Extended_Pictographic}/gu) || []).length;
  if (emojis > 2) blocker(`${emojis} Emojis in der Caption (max. 2)`);

  // Material: Quelle, Einverständnis, KI
  for (const id of post.fotos) {
    const k = katalog.find(x => x.id === id);
    if (!k) { blocker(`Foto ${id} nicht im Katalog`); continue; }
    if (!k.quelle) blocker(`Foto ${id}: Quelle/Nutzungsrecht fehlt im Katalog`);
    if (k.personen && !k.einverstaendnis) blocker(`Foto ${id} zeigt erkennbare Personen, aber kein Einverständnis im Katalog`);
    if (k.personen && k.ki) blocker(`Foto ${id}: KI-Bild mit Personen ist verboten`);
    if (k.einverstaendnis && /zu bestätigen/i.test(k.einverstaendnis)) warn(`Foto ${id}: Nutzungsfreigabe "${k.einverstaendnis}"`);
  }

  if (ergebnis.medien.typ === 'reel') {
    const v = JSON.parse(probe(ergebnis.medien.video, ['-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration']));
    const vid = v.streams.find(x => x.codec_type === 'video'), aud = v.streams.find(x => x.codec_type === 'audio');
    const dauer = +v.format.duration;
    if (vid.width !== 1080 || vid.height !== 1920) blocker(`Reel hat ${vid.width}x${vid.height} statt 1080x1920`);
    if (vid.r_frame_rate !== '30/1') warn(`Bildrate ${vid.r_frame_rate}`);
    if (dauer < 12 || dauer > 30.5) blocker(`Reel ist ${dauer.toFixed(1)} s lang (12 bis 30 s)`);
    if (!aud) blocker('Reel hat keine Tonspur');
    const ton = loudness(ergebnis.medien.video);
    m.ton = ton;
    if (aud && (ton.lufs < -16 || ton.lufs > -12)) blocker(`Lautheit ${ton.lufs} LUFS (Ziel -14 ±2)`);
    if (aud && ton.true_peak > -0.5) blocker(`True Peak ${ton.true_peak} dB (Ziel < -1)`);
    const schwarz = stderr('ffmpeg', ['-i', path.resolve(ROOT, ergebnis.medien.video), '-vf', 'blackdetect=d=0.1:pix_th=0.08', '-an', '-f', 'null', '-']);
    if (/black_start/.test(schwarz)) blocker('Schwarze Frames im Reel');
    // Schnitt im Takt
    const beat = 60 / m.zeitachse.bpm;
    const daneben = m.zeitachse.szenen.filter(sz => Math.abs(sz.start / beat - Math.round(sz.start / beat)) * beat > 1 / 30 + 1e-3);
    if (daneben.length) warn(`${daneben.length} Schnitte nicht auf dem Beat`);
    // Hook ab Frame 1
    const f0 = m.frames.find(f => f.t === 0);
    // Creator-Look: App-Text ist kleiner (ab 44 px), dafür als Kasten oder Kontur gut lesbar
    const minHook = (post.look || ergebnis.plan?.look) === 'creator' ? 44 : 80;
    if (!f0 || !f0.texte.some(t => t.schrift >= minHook)) blocker('Kein Hook-Text im ersten Frame');
    for (const f of m.frames) {
      for (const t of f.texte) {
        if (t.y < REEL_SICHER.oben - 10 || t.y + t.h > 1920 - REEL_SICHER.unten + 10) blocker(`Text außerhalb der Safe Zone bei ${f.t}s: "${t.text.slice(0, 40)}"`);
        if (t.y + t.h > 1000 && t.x + t.w > 1080 - REEL_SICHER.rechts + 10) blocker(`Text unter den Instagram-Buttons bei ${f.t}s: "${t.text.slice(0, 40)}"`);
        if (t.schrift < 24) blocker(`Schrift zu klein (${t.schrift}px) bei ${f.t}s`);
      }
      const w = f.texte.reduce((a, t) => a + woerter(t.text), 0);
      if (w > 22) warn(`Viel Text (${w} Wörter) bei ${f.t}s`);
      for (const ft of f.fotos) if (ft.video) { // Video: Bewegung kaschiert etwas mehr; 1080p quer -> hochkant = 1,78
          if (ft.vergroesserung > 2.0 && ft.w >= 1000) blocker(`Clip ist ${ft.vergroesserung}-fach vergrößert (max. 2,0)`);
          else if (ft.vergroesserung > 1.5 && ft.w >= 1000) warn(`Clip ${ft.vergroesserung}-fach vergrößert (Querformat hochkant beschnitten)`);
        } else if (ft.vergroesserung > 1.75 && ft.w >= 1000) blocker(`Foto ${ft.quelle} ist ${ft.vergroesserung}-fach vergrößert (Vollbild, max. 1,75)`);
        else if (ft.vergroesserung > 2.0) warn(`Foto ${ft.quelle} ${ft.vergroesserung}-fach vergrößert`);
    }
  } else {
    for (const fo of m.folien) {
      const max = fo.layout === 'lektion' ? 40 : 24;
      const w = fo.texte.reduce((a, t) => a + woerter(t.text), 0);
      if (w > max) blocker(`Folie ${fo.folie}: ${w} Wörter auf der Grafik (max. ${max})`);
      for (const t of fo.texte) {
        if (t.x < 34 || t.x + t.w > 1046 || t.y < 40 || t.y + t.h > 1310) blocker(`Folie ${fo.folie}: Text am Rand: "${t.text.slice(0, 40)}"`);
        if (t.schrift < 16) blocker(`Folie ${fo.folie}: Schrift ${t.schrift}px zu klein`);
      }
      for (const ft of fo.fotos) {
        const grenze = ft.w >= 1000 ? 1.6 : 1.9;
        if (ft.vergroesserung > grenze) blocker(`Folie ${fo.folie}: Foto ${ft.quelle} ist ${ft.vergroesserung}-fach vergrößert (max. ${grenze})`);
      }
    }
  }
  return { blocker: fehler, hinweise };
}

function loudness(video) {
  const out = stderr('ffmpeg', ['-i', path.resolve(ROOT, video), '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const sum = out.slice(out.lastIndexOf('Summary'));
  return { lufs: +(sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], true_peak: +(sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1] };
}

// Kontaktbogen der Reel-Frames (im Browser gesetzt, kein zusätzliches Werkzeug nötig)
async function kontaktbogen(renderer, video, zeiten, out) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plb-qc-'));
  const bilder = zeiten.map((t, i) => {
    const f = path.join(tmp, `${i}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', path.resolve(ROOT, video), '-frames:v', '1', '-vf', 'scale=360:640', f]);
    return { f, t };
  });
  const html = `<style>body{margin:0;background:#222;display:grid;grid-template-columns:repeat(6,360px);gap:4px;font:600 22px sans-serif;color:#fff}
    div{position:relative}span{position:absolute;left:8px;top:6px;background:#000a;padding:2px 8px}</style>
    ${bilder.map(b => `<div><img src="file://${b.f}" width="360" height="640"><span>${b.t.toFixed(1)} s</span></div>`).join('')}`;
  await renderer.laden(html, 6 * 360 + 20, Math.ceil(bilder.length / 6) * 644, tmp);
  await renderer.page.screenshot({ path: out, type: 'jpeg', quality: 85, fullPage: true });
  fs.rmSync(tmp, { recursive: true, force: true });
  return out;
}

const SCHEMA = obj({
  punkte: obj(Object.fromEntries(Object.entries(MAX).map(([k, v]) => [k, n(`0 bis ${v}`)]))),
  blocker: arr(s('kritischer Fehler: falsche Fakten, Urheberrecht, Einverständnis, kaputte Technik, unlesbarer Text, Bild passt nicht zum Text'), 'leer, wenn keine'),
  staerken: arr(s('was gut ist'), 'max. 3'),
  anweisungen: obj({ texter: arr(s('konkrete Änderung'), ''), grafik: arr(s('konkrete Änderung'), ''), video: arr(s('konkrete Änderung'), '') }),
  begruendung: s('2 bis 4 Sätze zur Bewertung'),
});

// Referenz-Reels (strategie/referenzen.json) als Maßstab für die Creative Review
function referenzen() {
  try {
    const r = JSON.parse(fs.readFileSync(path.join(ROOT, 'strategie/referenzen.json'), 'utf8')).referenzen;
    return r.filter(x => x.hook || x.struktur || x.rhythmus).slice(0, 12)
      .map(x => `- ${x.kategorie} (${x.konto || x.plattform}, ${x.datum}${x.kennzahlen ? ', ' + x.kennzahlen : ''}): ${[x.hook && 'Hook: ' + x.hook, x.rhythmus && 'Rhythmus: ' + x.rhythmus, x.struktur && 'Struktur: ' + x.struktur].filter(Boolean).join('; ')}`).join('\n');
  } catch { return '(keine Referenzen gefunden)'; }
}

// ---------- Stufe 2: visuelle Prüfung + Gesamtergebnis ----------
async function pruefe(renderer, { brief, post, inhalt, ergebnis, katalog, qcDir }) {
  const tech = technisch(post, ergebnis, katalog);
  const content = [];
  if (ergebnis.medien.typ === 'reel') {
    const za = ergebnis.messung.zeitachse, d = ergebnis.messung.dauer;
    const zeiten = [...new Set([0, ...za.szenen.flatMap(sz => [sz.start + Math.min(.5, sz.dauer / 2), sz.start + sz.dauer * .85]), d - .1].map(t => +Math.min(d - .05, t).toFixed(2)))].sort((a, b) => a - b).slice(0, 24);
    const bogen = await kontaktbogen(renderer, ergebnis.medien.video, zeiten, path.join(qcDir, path.basename(ergebnis.medien.video, '.mp4') + '-kontaktbogen.jpg'));
    ergebnis.kontaktbogen = bogen;
    content.push({ type: 'text', text: 'Kontaktbogen des fertigen Reels (Zeit oben links), danach das Cover und der erste Frame in voller Größe:' }, bildBlock(bogen), bildBlock(path.resolve(ROOT, ergebnis.medien.cover)));
    const f0 = path.join(qcDir, 'frame0.jpg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.resolve(ROOT, ergebnis.medien.video), '-frames:v', '1', '-q:v', '3', f0]);
    content.push(bildBlock(f0));
    content.push({ type: 'text', text: `Zeitachse (Start, Dauer, Übergang): ${JSON.stringify(za.szenen)}\nTempo: ${za.bpm} BPM. Sounddesign: ${JSON.stringify(za.sfx)}
Tonmessung: ${JSON.stringify(ergebnis.messung.ton)} (Ziel -14 LUFS). Du kannst den Ton nicht hören: bewerte ihn anhand dieser Messwerte
und ob Schnitte, Akzente und Sounddesign zueinander passen. Bewegung siehst du nur in Einzelbildern: achte auf Unterschiede zwischen
den Frames derselben Szene (Kamerafahrt, Text-Animation) und auf Übergänge mit Bewegungsunschärfe.` });
  } else {
    const bilder = ergebnis.medien.typ === 'karussell' ? ergebnis.medien.bilder : [ergebnis.medien.bild];
    content.push({ type: 'text', text: `Fertige Grafik(en) in Reihenfolge (${bilder.length}):` }, ...bilder.map(b => bildBlock(path.resolve(ROOT, b))));
  }
  content.push({ type: 'text', text: `Caption:\n${post.caption}\n\nBrief (nur Kontext): ${JSON.stringify(brief)}
Technische Prüfung (Code): Blocker ${JSON.stringify(tech.blocker)}, Hinweise ${JSON.stringify(tech.hinweise)}
Verwendete Fotos laut Katalog: ${JSON.stringify(katalog.filter(k => post.fotos.includes(k.id)))}

${ergebnis.medien.typ === 'reel' ? `Vergleiche mit diesen dokumentierten Referenzen erfolgreicher Reels (Kennzahlen laut Quelle, nicht selbst angesehen):
${referenzen()}
Frage dich: Würde dieses Reel neben ihnen im Feed bestehen (Hook im ersten Frame, Bewegung, Tempo, Wiedererkennung, Teilbarkeit)?
Ein Reel aus Standbildern mit Zoom gilt als Diashow und bekommt bei professionalitaet und originalitaet höchstens die Hälfte.` : ''}

Bewerte streng wie eine Creative Directorin einer guten Agentur, nur nach dem, was du siehst und was gemessen wurde.
90 Punkte heißt: würde so von einer professionellen Agentur veröffentlicht. Typische Abzüge: Text schlecht lesbar,
Bild passt nicht zur Aussage, Bild wirkt wie Stock oder KI, unscharf/hochskaliert, generische Sprache, zu viel Text,
schwacher Hook, Reel wirkt wie Diashow. Gib konkrete, umsetzbare Anweisungen.` });

  const { json } = await frage('qc', content, { schema: SCHEMA, effort: 'high' });
  const punkte = Object.fromEntries(Object.entries(MAX).map(([k, v]) => [k, Math.max(0, Math.min(v, Math.round(json.punkte[k] || 0)))]));
  const gesamt = Object.values(punkte).reduce((a, b) => a + b, 0);
  const blocker = [...tech.blocker, ...json.blocker];
  return { bestanden: gesamt >= SCHWELLE && !blocker.length, gesamt, punkte, blocker, hinweise: tech.hinweise, staerken: json.staerken, anweisungen: json.anweisungen, begruendung: json.begruendung, ton: ergebnis.messung.ton };
}

module.exports = { pruefe, technisch, kontaktbogen, loudness, MAX, SCHWELLE };
