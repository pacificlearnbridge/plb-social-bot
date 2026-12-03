// Holt die eigenen, bereits veröffentlichten Instagram-Posts (Texte, Vorschaubilder, Bildstreifen aus Videos),
// damit der Bot Stil, Ton und Schnitt daran ausrichten kann. Ergebnis: stil/instagram/
// Braucht die Secrets META_TOKEN und IG_USER_ID. Aufruf: node tools/instagram_stil.js [anzahl]
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const V = require('../config.json').graph_version || 'v23.0';
const OUT = path.join(__dirname, '..', 'stil', 'instagram');
const need = n => { if (!process.env[n]) throw new Error(`Secret ${n} fehlt`); return process.env[n]; };

async function get(url) {
  const r = await fetch(url); const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(JSON.stringify(j.error || j)); return j;
}
async function laden(url, ziel) { const r = await fetch(url); if (!r.ok) throw new Error('Download ' + r.status); fs.writeFileSync(ziel, Buffer.from(await r.arrayBuffer())); }
const ff = args => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);

(async () => {
  if (!process.env.META_TOKEN || !process.env.IG_USER_ID) {
    console.log('::warning title=Meta-Secrets fehlen::META_TOKEN und IG_USER_ID sind noch nicht eingetragen (ANLEITUNG.md, Schritte 2 bis 6). Nichts geholt.');
    return;
  }
  const anzahl = Number(process.argv[2] || 25);
  fs.mkdirSync(OUT, { recursive: true });
  const fields = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';
  const j = await get(`https://graph.facebook.com/${V}/${need('IG_USER_ID')}/media?fields=${fields}&limit=${anzahl}&access_token=${need('META_TOKEN')}`);
  const posts = [];
  for (const m of j.data || []) {
    const p = { id: m.id, datum: m.timestamp, typ: m.media_product_type === 'REELS' ? 'REEL' : m.media_type, link: m.permalink,
      likes: m.like_count, kommentare: m.comments_count, caption: m.caption || '' };
    try {
      if (m.media_type === 'VIDEO' && m.media_url) {
        const tmp = path.join(os.tmpdir(), m.id + '.mp4'); await laden(m.media_url, tmp);
        const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', tmp]).toString());
        const dauer = Number(info.format.duration); p.dauer_s = Math.round(dauer * 10) / 10;
        const v = info.streams.find(s => s.codec_type === 'video'); p.format = v ? `${v.width}x${v.height}` : '';
        p.ton = info.streams.some(s => s.codec_type === 'audio');
        // Schnitte zählen (Szenenwechsel)
        const sc = execFileSync('ffmpeg', ['-i', tmp, '-vf', "select='gt(scene,0.3)',showinfo", '-f', 'null', '-'], { stdio: ['ignore', 'ignore', 'pipe'] }).toString();
        p.schnitte = (sc.match(/pts_time:/g) || []).length;
        // Bildstreifen mit 10 gleichmäßig verteilten Bildern
        ff(['-i', tmp, '-vf', `fps=${(10 / dauer).toFixed(4)},scale=216:-2,tile=10x1:padding=4:color=white`, '-frames:v', '1', '-q:v', '4', path.join(OUT, m.id + '-streifen.jpg')]);
        fs.unlinkSync(tmp);
      } else {
        const url = m.media_url || m.thumbnail_url;
        if (url) { const tmp = path.join(os.tmpdir(), m.id + '.img'); await laden(url, tmp); ff(['-i', tmp, '-vf', 'scale=540:-2', '-q:v', '4', path.join(OUT, m.id + '.jpg')]); fs.unlinkSync(tmp); }
      }
    } catch (e) { p.fehler = e.message; }
    posts.push(p);
    console.log(p.datum, p.typ, p.dauer_s || '', (p.caption.split('\n')[0] || '').slice(0, 60));
  }
  fs.writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(posts, null, 2) + '\n');
  console.log(`${posts.length} Posts gespeichert in stil/instagram/`);
})().catch(e => { console.error(e); process.exit(1); });
