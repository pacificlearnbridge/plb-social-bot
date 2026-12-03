// Reel-Produktion: Plan -> Frames (Browser, deterministisch) -> H.264 + Ton (Musik + Sounddesign) -> Cover.
// Echte Videoclips (medium.typ = "video") werden Frame für Frame übernommen; Fotos bekommen echte
// Kamerabewegung (Push-in, Pan, Handkamera), Übergänge mit Bewegungsunschärfe und Beat-Akzente.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync, spawn } = require('child_process');
const { REEL_CSS } = require('../design/reel-stil');
const { LOGO, REEL_SICHER, ROOT } = require('../design/marke');
const { MESSEN } = require('../design/renderer');

const FPS = 30;
const url = f => 'file://' + path.resolve(ROOT, f);

// Zeitachse berechnen: Starts, Beat-Akzente, Sounddesign
function zeitachse(plan) {
  let t = 0;
  const szenen = plan.szenen.map(s => { const o = { ...s, start: +t.toFixed(3) }; t += s.dauer; return o; });
  const dauer = +t.toFixed(3);
  const beat = 60 / plan.bpm;
  const akzente = szenen.slice(1).filter(s => (s.rein || 'schnitt') === 'schnitt').map(s => s.start);
  const sfx = [];
  szenen.forEach((s, i) => {
    if (i > 0 && s.rein === 'whip') sfx.push({ art: 'whoosh', t: s.start });
    if (i > 0 && s.rein === 'zoom') sfx.push({ art: 'whoosh', t: s.start, lautst: .7 });
    for (const x of s.texte || []) {
      if (x.art === 'zeit') sfx.push({ art: 'tick', t: s.start + (x.ab || 0) });
      if (x.art === 'falsch') sfx.push({ art: 'tick', t: s.start + (x.ab || 0) + (x.strich ?? .7), lautst: 1.4 });
    }
  });
  const drop = szenen[1] ? szenen[1].start : 0;
  if (drop) sfx.push({ art: 'impact', t: drop });
  return { szenen, dauer, beat, akzente, sfx, drop };
}

function medienVorbereiten(szenen, tmp) {
  for (const [i, s] of szenen.entries()) {
    const m = s.medium; if (!m) continue;
    if (m.typ === 'video') {
      const dir = path.join(tmp, `clip${i}`); fs.mkdirSync(dir, { recursive: true });
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(m.von || 0), '-t', String(s.dauer + 0.5), '-i', path.resolve(ROOT, m.datei),
        '-vf', `fps=${FPS},scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920`, '-q:v', '3', path.join(dir, '%04d.jpg')]);
      m.frames = fs.readdirSync(dir).sort().map(f => 'file://' + path.join(dir, f));
      s.medium = { ...m, datei: m.frames[0] };
    } else s.medium = { ...m, datei: url(m.datei) };
  }
}

async function rendereReel(renderer, plan, out) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plb-reel-'));
  const za = zeitachse(plan);
  medienVorbereiten(za.szenen, tmp);
  const PLAN = { szenen: za.szenen, fps: FPS, akzente: za.akzente, sicher: REEL_SICHER, logo: LOGO };
  const html = `<style>${REEL_CSS}</style><div id="reel"></div><div id="blitz"></div><div id="vignette"></div>
    <canvas id="korn" width="360" height="640"></canvas>
    <svg width="0" height="0" style="position:absolute"><filter id="mb" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur id="mbx" stdDeviation="0 0"/></filter></svg>
    <script>window.PLAN=${JSON.stringify(PLAN)}</script><script src="${url('src/design/reel-laufzeit.js')}"></script>`;
  const page = renderer.page;
  await renderer.laden(html, 1080, 1920, tmp);

  // Video kodieren: Frames direkt per Pipe an ffmpeg
  const stumm = path.join(tmp, 'bild.mp4');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), stumm]);
  const fertig = new Promise((res, rej) => { ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg Video fehlgeschlagen'))); ff.stdin.on('error', rej); });
  const n = Math.round(za.dauer * FPS);
  const messpunkte = new Map([[0, 'erster-frame']]); // Frame -> Zweck
  za.szenen.forEach(s => {
    messpunkte.set(Math.round((s.start + s.dauer * .5) * FPS), 'szene');
    for (const x of s.texte || []) messpunkte.set(Math.round((s.start + Math.min((x.bis ?? s.dauer) - .05, (x.ab || 0) + .9)) * FPS), 'text');
  });
  const messungen = [];
  for (let f = 0; f < n; f++) {
    await page.evaluate(t => window.zeichne(t), f / FPS);
    if (messpunkte.has(f)) messungen.push({ t: +(f / FPS).toFixed(2), ...(await page.evaluate(MESSEN)) });
    const buf = await page.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await fertig;

  // Ton: Musik im Tempo des Schnitts + Sounddesign, dann Lautheit auf -14 LUFS (Instagram-Referenz)
  const tonPlan = path.join(tmp, 'ton.json'), tonWav = path.join(tmp, 'ton.wav');
  fs.writeFileSync(tonPlan, JSON.stringify({ bpm: plan.bpm, dauer: za.dauer, stimmung: plan.stimmung || 'warm', drop: za.drop, sfx: za.sfx, seed: plan.seed || 7 }));
  execFileSync('python3', [path.join(ROOT, 'tools/ton.py'), '--plan', tonPlan, '--out', tonWav]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', stumm, '-i', tonWav, '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);

  // Cover: Frame, in dem der Hook vollständig steht (und im 3:4-Profilraster mittig lesbar ist)
  const coverT = plan.cover_t ?? Math.min(za.szenen[0].dauer - 0.1, 1.0);
  await page.evaluate(t => window.zeichne(t), coverT);
  const cover = out.replace(/\.mp4$/, '-cover.jpg');
  await page.screenshot({ path: cover, type: 'jpeg', quality: 94 });

  fs.rmSync(tmp, { recursive: true, force: true });
  return { video: out, cover, dauer: za.dauer, messungen, zeitachse: { szenen: za.szenen.map(s => ({ start: s.start, dauer: s.dauer, rein: s.rein || 'schnitt' })), bpm: plan.bpm, sfx: za.sfx } };
}

module.exports = { rendereReel, zeitachse, FPS };
