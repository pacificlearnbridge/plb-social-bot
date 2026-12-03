// Erstellt die Posts für einen Tag (Standard: morgen) und legt sie in queue/<datum>/ ab.
// Aufruf: node src/generate.js [--datum JJJJ-MM-TT] [--format reel] [--vorschau]
//   --vorschau  erstellt nur Dateien unter vorschau/, ändert keinen Verlauf und nichts in queue/
const fs = require('fs'), path = require('path');
const { erstelleInhalt } = require('./content');
const { Renderer } = require('./render');
const { ROOT, config, wochentag, heuteWien, plusTage, ladeJson, speichereJson } = require('./util');
const { erstelleFreigabeIssue } = require('./review');
const { katalogAktualisieren } = require('./fotos');

const args = process.argv.slice(2);
const arg = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : undefined; };
const vorschau = args.includes('--vorschau');

const ZIELGRUPPEN = ['Gap Year nach der Matura (18 bis 21 Jahre)', 'Gap Year oder Auszeit nach dem Studium (21 bis 28 Jahre)', 'Junge Erwachsene, die sich weiterbilden wollen (Studium im Ausland, IELTS, Beruf)'];

async function main() {
  const datum = arg('datum') || plusTage(heuteWien(), 1);
  const formate = arg('format') ? [arg('format')] : config.wochenplan[wochentag(datum)];
  if (!process.env.PLB_DEMO) await katalogAktualisieren(config.modell);
  const katalog = ladeJson('photos/katalog.json');
  const foto = id => katalog.find(k => k.id === id).datei;
  const verlaufDatei = 'queue/verlauf.json';
  const verlauf = ladeJson(verlaufDatei, { posts: [] });
  const kuerzlich = [...new Set(verlauf.posts.slice(-12).flatMap(p => p.fotos))];
  const letzteThemen = verlauf.posts.slice(-30).map(p => p.thema);
  const outDir = path.join(ROOT, vorschau ? 'vorschau' : 'queue', datum);
  fs.mkdirSync(outDir, { recursive: true });

  const r = new Renderer();
  await r.start();
  const erstellt = [];
  try {
    for (const [i, format] of formate.entries()) {
      const slot = config.slots[i] || config.slots[config.slots.length - 1];
      const slotName = slot.replace(':', '');
      const postFile = path.join(outDir, `${slotName}.json`);
      if (!vorschau && fs.existsSync(postFile)) { console.log(`${datum} ${slot} existiert schon, übersprungen`); continue; }
      const zielgruppe = ZIELGRUPPEN[(verlauf.posts.length + i) % ZIELGRUPPEN.length];
      console.log(`Erstelle ${format} für ${datum} ${slot} (${zielgruppe}) ...`);
      const { daten: d, usage } = await erstelleInhalt({ format, datum, zielgruppe, katalog, kuerzlich, letzteThemen, modell: config.modell });
      const base = path.join(outDir, slotName);
      let medien, fotos;
      if (format === 'reel') {
        const szenen = d.szenen.map((s, k) => ({ foto: foto(s.foto_id), kategorie: katalog.find(x => x.id === s.foto_id)?.kategorie, titel: s.titel, kicker: s.kicker, logo: k === d.szenen.length - 1 }));
        const musik = waehleMusik(verlauf.posts.filter(p => p.format === 'reel').length);
        const { video, cover } = await r.reel(szenen, base + '.mp4', { musik });
        medien = { typ: 'reel', video: rel(video), cover: rel(cover), musik };
        fotos = d.szenen.map(s => s.foto_id);
      } else if (format === 'karussell') {
        const n = d.punkte.length + 2;
        const folien = [
          { vorlage: 'karussell_titel', foto: foto(d.titel.foto_id), daten: d.titel },
          ...d.punkte.map((p, k) => ({ vorlage: 'karussell_punkt', foto: foto(p.foto_id), daten: { ...p, nummer: String(k + 1), seite: `${k + 2} / ${n}` } })),
          { vorlage: 'karussell_cta', foto: null, daten: d.schluss },
        ];
        medien = { typ: 'karussell', bilder: (await r.karussell(folien, base)).map(rel) };
        fotos = [d.titel.foto_id, ...d.punkte.map(p => p.foto_id)];
      } else {
        const bild = await r.bild(format, d, foto(d.foto_id), d.foto2_id && foto(d.foto2_id), base + '.jpg');
        medien = { typ: 'bild', bild: rel(bild) };
        fotos = [d.foto_id, d.foto2_id].filter(Boolean);
      }
      const post = { datum, slot, format, zielgruppe, thema: d.thema, caption: d.caption, medien, fotos, status: 'geplant', erstellt: new Date().toISOString(), tokens: usage };
      speichereJson(postFile, post);
      kuerzlich.push(...fotos); letzteThemen.push(d.thema);
      if (!vorschau) verlauf.posts.push({ datum, slot, format, thema: d.thema, fotos });
      erstellt.push(post);
      console.log(`  fertig: ${d.thema}`);
    }
  } finally { await r.stop(); }

  if (!vorschau) {
    speichereJson(verlaufDatei, verlauf);
    if (config.freigabe_noetig && erstellt.length) await erstelleFreigabeIssue(datum, erstellt);
  }
}

const rel = f => path.relative(ROOT, f);

// Lizenzfreie Musik aus assets/musik/ (selbst erzeugt, siehe tools/musik_erzeugen.py), reihum
function waehleMusik(n) {
  const dir = path.join(ROOT, 'assets/musik');
  const tracks = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /\.(m4a|mp3|wav)$/i.test(f)).sort() : [];
  return tracks.length ? `assets/musik/${tracks[n % tracks.length]}` : undefined;
}

main().catch(e => { console.error(e); process.exit(1); });
