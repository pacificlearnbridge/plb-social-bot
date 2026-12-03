// Tagesablauf der Agentur: Recherche -> Konzept -> Creative Direction -> Material -> Produktion -> Rendering ->
// unabhängige Prüfung -> Revision -> Vorschau zur Freigabe. Veröffentlicht wird separat (src/publish.js),
// und nur, was bestanden hat und (solange freigabe_noetig gilt) von Bahar freigegeben wurde.
// Aufruf: node src/pipeline.js [--datum JJJJ-MM-TT] [--format reel] [--vorschau]
const fs = require('fs'), path = require('path');
const { ROOT, config, wochentag, heuteWien, plusTage, ladeJson, speichereJson } = require('./util');
const { Renderer } = require('./design/renderer');
const { trendRecherche } = require('./agenten/trends');
const { planeTag } = require('./agenten/creative_director');
const { schreibe } = require('./agenten/texter');
const { produziere } = require('./produktion');
const { pruefe } = require('./agenten/qualitaet');
const { verbrauch } = require('./agenten/ki');
const { rastervorschau } = require('./vorschau');
const { erstelleFreigabeIssue } = require('./review');
const { katalogAktualisieren } = require('./fotos');

const args = process.argv.slice(2);
const arg = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
const MAX_REVISIONEN = 2;
const rel = f => path.relative(ROOT, path.resolve(ROOT, f));

function historieLaden() {
  const h = ladeJson('strategie/historie.json', null);
  if (h) return h;
  // einmalige Übernahme aus dem alten Verlauf
  return { posts: ladeJson('queue/verlauf.json', { posts: [] }).posts.map(p => ({ ...p, saeule: 'lifestyle', vorlage: p.format, idee: p.thema, hook: p.thema, status: 'alt' })) };
}

function fotosAus(format, inhalt) {
  if (format === 'reel') return [...new Set(inhalt.szenen.map(s => s.foto_id).filter(Boolean))];
  if (format === 'karussell') return [...new Set(inhalt.folien.map(f => f.foto_id).filter(Boolean))];
  return [inhalt.foto_id];
}

async function main() {
  const vorschau = args.includes('--vorschau');
  const datum = arg('datum') || plusTage(heuteWien(), 1);
  const formate = arg('format') ? [arg('format')] : config.wochenplan[wochentag(datum)];
  const slots = config.slots.slice(0, formate.length);
  const outDir = path.join(ROOT, vorschau ? 'vorschau' : 'queue', datum);
  const qcDir = path.join(outDir, 'qc');
  if (!vorschau && slots.every(sl => fs.existsSync(path.join(outDir, sl.replace(':', '') + '.json')))) { console.log(`${datum}: schon erstellt.`); return; }
  fs.mkdirSync(qcDir, { recursive: true });

  await katalogAktualisieren(config.modell);
  const katalog = ladeJson('photos/katalog.json');
  const historie = historieLaden();
  let trends = null;
  try { trends = await trendRecherche(datum); } catch (e) { console.log('::warning::Trend-Recherche fehlgeschlagen: ' + e.message); }
  const performance = ladeJson('strategie/performance.json', null);

  const plan = await planeTag({ datum, formate, slots, historie: historie.posts, trends, performance, katalog });
  speichereJson(path.join(rel(outDir), 'plan.json'), plan);
  if (plan.notiz_an_bahar) console.log('::notice title=Creative Director::' + plan.notiz_an_bahar);

  const r = new Renderer(); await r.start();
  const ergebnisse = [];
  try {
    for (const brief of plan.briefs) {
      const slotName = brief.slot.replace(':', '');
      let revision = null, post = null;
      for (let runde = 0; runde <= MAX_REVISIONEN; runde++) {
        const inhalt = await schreibe({ brief, katalog, revision });
        const basis = path.join(outDir, runde ? `${slotName}-v${runde + 1}` : slotName);
        const fotos = fotosAus(brief.format, inhalt);
        const ergebnis = await produziere(r, brief, inhalt, katalog, basis);
        post = { datum, slot: brief.slot, format: brief.format, vorlage: brief.vorlage, saeule: brief.saeule, idee: brief.idee, hook: inhalt.hook,
          trend_bezug: brief.trend_bezug, caption: inhalt.caption, fotos, inhalt, plan: ergebnis.plan, medien: ergebnis.medien };
        const qc = await pruefe(r, { brief, post, inhalt, ergebnis, katalog, qcDir });
        post.qc = { runde: runde + 1, ...qc, kontaktbogen: ergebnis.kontaktbogen && rel(ergebnis.kontaktbogen) };
        console.log(`${brief.slot} ${brief.format}/${brief.vorlage} Runde ${runde + 1}: ${qc.gesamt}/100${qc.blocker.length ? ', Blocker: ' + qc.blocker.join('; ') : ''}`);
        if (qc.bestanden) break;
        revision = { vorher: inhalt, gesamt: qc.gesamt, blocker: qc.blocker, anweisungen: qc.anweisungen };
      }
      // Pfade relativ speichern
      const m = post.medien;
      post.medien = m.typ === 'reel' ? { ...m, video: rel(m.video), cover: rel(m.cover) } : m.typ === 'karussell' ? { ...m, bilder: m.bilder.map(rel) } : { ...m, bild: rel(m.bild) };
      post.status = post.qc.bestanden ? 'geplant' : 'abgelehnt';
      post.erstellt = new Date().toISOString();
      speichereJson(path.join(rel(outDir), slotName + '.json'), post);
      if (!vorschau) historie.posts.push({ datum, slot: post.slot, format: post.format, vorlage: post.vorlage, saeule: post.saeule, idee: post.idee, hook: post.hook, fotos: post.fotos, qc_gesamt: post.qc.gesamt, status: post.status });
      ergebnisse.push(post);
    }
    const ok = ergebnisse.filter(p => p.status === 'geplant');
    const raster = ok.length ? rel(await rastervorschau(r, ok, path.join(outDir, 'raster.jpg'))) : null;
    if (!vorschau) {
      speichereJson('strategie/historie.json', historie);
      if (config.freigabe_noetig) await erstelleFreigabeIssue(datum, ergebnisse, raster);
    }
  } finally { await r.stop(); }
  const kosten = (verbrauch.input * 4 + verbrauch.output * 20) / 1e6 + verbrauch.suchen * 0.01;
  console.log(`Modellaufrufe: ${verbrauch.aufrufe}, Tokens ${verbrauch.input} ein / ${verbrauch.output} aus, ${verbrauch.suchen} Suchen, ca. ${kosten.toFixed(2)} USD`);
}

main().catch(e => { console.error(e); process.exit(1); });
