// Vorschau der Creator-Bildposts (Meme, POV, Notizen, Photo Dump) aus test/creator-bilder.json.
// Aufruf: node tools/bilder_vorschau.js [--out vorschau/creator-bilder]
const fs = require('fs'), path = require('path');
const { ROOT, ladeJson } = require('../src/util');
const { Renderer } = require('../src/design/renderer');

const args = process.argv.slice(2);
const out = path.join(ROOT, args.includes('--out') ? args[args.indexOf('--out') + 1] : 'vorschau/creator-bilder');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const { posts } = ladeJson('test/creator-bilder.json');
  const r = new Renderer(); await r.start();
  try {
    for (const p of posts) {
      for (const [i, f] of p.folien.entries()) {
        const ziel = path.join(out, `${p.slot}${p.folien.length > 1 ? '-' + (i + 1) : ''}.jpg`);
        await r.feed(f.layout, f, f.bild || null, ziel);
        console.log(path.relative(ROOT, ziel));
      }
    }
  } finally { await r.stop(); }
})().catch(e => { console.error(e); process.exit(1); });
