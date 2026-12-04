// Rendert Testinhalte (test/testlauf.json) mit der echten Produktionskette und der technischen Qualitätskontrolle,
// ohne Modellaufrufe. Ergebnis: vorschau/testlauf/ (Grafiken, Reels, Cover, Kontaktbögen, Profilraster, bericht.json).
// Aufruf: node tools/testlauf.js [--nur D,E] [--raster-extra ordner-mit-alten-kacheln]
const fs = require('fs'), path = require('path');
const { ROOT, ladeJson, speichereJson } = require('../src/util');
const { Renderer } = require('../src/design/renderer');
const { produziere } = require('../src/produktion');
const { technisch, kontaktbogen } = require('../src/agenten/qualitaet');
const { rastervorschau } = require('../src/vorschau');

const args = process.argv.slice(2);
const arg = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };

(async () => {
  const katalog = ladeJson('photos/katalog.json');
  const { posts } = ladeJson(arg('datei') || 'test/testlauf.json');
  const nur = arg('nur') ? arg('nur').split(',') : null;
  const out = path.join(ROOT, arg('out') || 'vorschau/testlauf');
  fs.mkdirSync(out, { recursive: true });
  const r = new Renderer(); await r.start();
  const bericht = [], fertige = [];
  try {
    for (const { brief, inhalt } of posts) {
      if (nur && !nur.includes(brief.slot)) continue;
      const t0 = Date.now();
      const ergebnis = await produziere(r, brief, inhalt, katalog, path.join(out, brief.slot));
      const fotos = brief.format === 'reel' ? [...new Set(inhalt.szenen.map(s => s.foto_id).filter(Boolean))]
        : brief.format === 'karussell' ? [...new Set(inhalt.folien.map(f => f.foto_id).filter(Boolean))] : [inhalt.foto_id];
      const post = { datum: 'test', slot: brief.slot, format: brief.format, caption: inhalt.caption, fotos, medien: ergebnis.medien };
      const tech = technisch(post, ergebnis, katalog);
      if (ergebnis.medien.typ === 'reel') {
        const za = ergebnis.messung.zeitachse, d = ergebnis.messung.dauer;
        const zeiten = [...new Set([0, ...za.szenen.flatMap(sz => [sz.start + Math.min(.5, sz.dauer / 2), sz.start + sz.dauer * .85]), d - .1].map(t => +Math.min(d - .05, t).toFixed(2)))].sort((a, b) => a - b).slice(0, 24);
        await kontaktbogen(r, ergebnis.medien.video, zeiten, path.join(out, brief.slot + '-kontaktbogen.jpg'));
      }
      console.log(`${brief.slot} ${brief.format}/${brief.vorlage}: ${((Date.now() - t0) / 1000).toFixed(0)} s, Blocker: ${tech.blocker.length ? tech.blocker.join('; ') : 'keine'}${tech.hinweise.length ? ' | Hinweise: ' + tech.hinweise.join('; ') : ''}`);
      bericht.push({ slot: brief.slot, format: brief.format, vorlage: brief.vorlage, technik: tech, ton: ergebnis.messung.ton || null, dauer: ergebnis.messung.dauer || null });
      fertige.push({ ...post, datum: 'test', slot: brief.slot, medien: Object.fromEntries(Object.entries(ergebnis.medien).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => path.relative(ROOT, x)) : typeof v === 'string' && v.startsWith('/') ? path.relative(ROOT, v) : v])) });
    }
    const extraDir = arg('raster-extra');
    const extra = extraDir ? fs.readdirSync(extraDir).filter(f => /\.jpe?g$/.test(f)).sort().map(f => ({ bild: path.resolve(extraDir, f), typ: 'bild' })) : [];
    if (fertige.length) await rastervorschau(r, fertige.slice().reverse(), path.join(out, 'raster.jpg'), { extra });
  } finally { await r.stop(); }
  speichereJson('vorschau/testlauf/bericht.json', bericht);
})().catch(e => { console.error(e); process.exit(1); });
