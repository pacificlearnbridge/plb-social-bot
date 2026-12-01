// Veröffentlicht fällige Posts. Läuft mehrmals am Tag (GitHub Actions) und postet jeden Post genau einmal,
// sobald seine Uhrzeit in Wien erreicht ist (bis zu 3 Stunden danach, falls GitHub verspätet startet).
// Aufruf: node src/publish.js [--sofort JJJJ-MM-TT/1200]  (postet einen bestimmten Post sofort, z. B. zum Testen)
const fs = require('fs'), path = require('path');
const { ROOT, config, jetztWien, slotMinuten, ladeJson, speichereJson } = require('./util');
const { veroeffentliche } = require('./meta');
const { istFreigegeben } = require('./review');

async function main() {
  const args = process.argv.slice(2);
  const sofort = args.includes('--sofort') ? args[args.indexOf('--sofort') + 1] : null;
  const { datum, minuten } = jetztWien();
  let faellig = [];
  if (sofort) faellig = [path.join('queue', sofort + '.json')];
  else {
    const dir = path.join(ROOT, 'queue', datum);
    if (!fs.existsSync(dir)) { console.log(`Keine Posts für ${datum} vorhanden.`); return; }
    for (const f of fs.readdirSync(dir).filter(f => /^\d{4}\.json$/.test(f)).sort()) {
      const p = ladeJson(path.join('queue', datum, f));
      const diff = minuten - slotMinuten(p.slot);
      if (p.status === 'geplant' && diff >= 0 && diff <= 180) faellig.push(path.join('queue', datum, f));
    }
  }
  if (!faellig.length) { console.log('Gerade ist nichts fällig.'); return; }
  if (config.freigabe_noetig && !sofort && !(await istFreigegeben(datum))) { console.log(`Posts für ${datum} sind noch nicht freigegeben (Label "freigegeben" fehlt).`); return; }

  let fehler = false;
  for (const f of faellig) {
    const post = ladeJson(f);
    try {
      console.log(`Veröffentliche ${post.datum} ${post.slot} (${post.format}) ...`);
      post.ergebnis = await veroeffentliche(post);
      post.status = 'veroeffentlicht';
      post.veroeffentlicht = new Date().toISOString();
      console.log('  OK', post.ergebnis);
    } catch (e) {
      post.status = 'fehler'; post.fehler = String(e.message || e); fehler = true;
      console.error('  FEHLER', post.fehler);
    }
    speichereJson(f, post);
  }
  if (fehler) process.exitCode = 1; // GitHub schickt dann eine E-Mail
}

main().catch(e => { console.error(e); process.exit(1); });
