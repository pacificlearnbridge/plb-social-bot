// Vorschau für die Freigabe: neue Posts oben im Instagram-Profilraster (3 Spalten, 3:4-Kacheln wie in der App),
// darunter die bisherigen Posts. So sieht Bahar, ob der Feed als Ganzes stimmig bleibt.
const fs = require('fs'), path = require('path');
const { ROOT, ladeJson } = require('./util');

const kachel = p => p.medien.typ === 'reel' ? p.medien.cover : p.medien.typ === 'karussell' ? p.medien.bilder[0] : p.medien.bild;

function bisherige(ausser) {
  const liste = [];
  const q = path.join(ROOT, 'queue');
  if (fs.existsSync(q)) for (const tag of fs.readdirSync(q).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().reverse())
    for (const f of fs.readdirSync(path.join(q, tag)).filter(f => /^\d{4}\.json$/.test(f)).sort().reverse()) {
      const p = ladeJson(path.join('queue', tag, f));
      if (!ausser.has(`${p.datum} ${p.slot}`) && ['veroeffentlicht', 'geplant'].includes(p.status) && p.medien) liste.push({ bild: kachel(p), typ: p.medien.typ });
    }
  // bereits auf Instagram (Workflow "Instagram-Stil holen") oder manuell abgelegte Kacheln
  const ig = path.join(ROOT, 'stil/instagram/posts.json');
  if (fs.existsSync(ig)) for (const p of ladeJson('stil/instagram/posts.json')) { const f = `stil/instagram/${p.id}.jpg`; if (fs.existsSync(path.join(ROOT, f))) liste.push({ bild: f, typ: p.media_type === 'VIDEO' ? 'reel' : 'bild' }); }
  return liste;
}

async function rastervorschau(renderer, neue, out, { extra = [] } = {}) {
  const ausser = new Set(neue.map(p => `${p.datum} ${p.slot}`));
  const kacheln = [...neue.slice().reverse().map(p => ({ bild: kachel(p), typ: p.medien.typ, neu: `${p.slot}` })), ...bisherige(ausser), ...extra].slice(0, 12);
  const icon = t => t === 'reel' ? '▶' : t === 'karussell' ? '❐' : '';
  const html = `<style>body{margin:0;background:#fff;font:600 20px 'Inter Tight',sans-serif;width:1086px}
    .kopf{padding:28px 30px 18px;font-size:26px;color:#111}.kopf small{display:block;font-weight:400;font-size:18px;color:#777;margin-top:4px}
    .raster{display:grid;grid-template-columns:repeat(3,360px);gap:3px}
    .k{position:relative;width:360px;height:480px;overflow:hidden;background:#eee}.k img{width:100%;height:100%;object-fit:cover}
    .neu{position:absolute;left:10px;top:10px;background:#e3a94b;color:#14201f;padding:4px 10px;border-radius:4px;font-size:17px}
    .typ{position:absolute;right:10px;top:8px;color:#fff;font-size:24px;text-shadow:0 1px 4px #0008}
    .k.neu-k{outline:4px solid #e3a94b;outline-offset:-4px}</style>
    <div class="kopf">@pacificlearnbridge · Vorschau im Profilraster<small>Neue Posts markiert. Kacheln im 3:4-Ausschnitt wie in der Instagram-App.</small></div>
    <div class="raster">${kacheln.map(k => `<div class="k ${k.neu ? 'neu-k' : ''}"><img src="file://${path.resolve(ROOT, k.bild)}">${k.neu ? `<span class="neu">NEU ${k.neu}</span>` : ''}<span class="typ">${icon(k.typ)}</span></div>`).join('')}</div>`;
  await renderer.laden(html, 1086, 100, path.dirname(out));
  await renderer.page.screenshot({ path: out, type: 'jpeg', quality: 88, fullPage: true });
  return out;
}

module.exports = { rastervorschau };
