// Reel-Produktion: Plan -> Remotion (Komposition PlbReel, deterministisch je Frame) -> H.264 + Ton (Musik + Sounddesign) -> Cover.
// Echte Videoclips (medium.typ = "video") werden Frame für Frame übernommen; Fotos bekommen echte
// Kamerabewegung (Push-in, Pan, Handkamera), Übergänge mit Bewegungsunschärfe und Beat-Akzente.
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const { REEL_CSS: BASIS_REEL_CSS, CREATOR_CSS } = require('../design/reel-stil');
const cssFuer = plan => BASIS_REEL_CSS + (plan.look === 'creator' ? CREATOR_CSS : '');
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
  const creator = plan.look === 'creator'; // roh: keine Beat-Punches, kein Impact-Sound
  const akzente = creator ? [] : szenen.slice(1).filter(s => (s.rein || 'schnitt') === 'schnitt').map(s => s.start);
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
  if (drop && !creator) sfx.push({ art: 'impact', t: drop });
  return { szenen, dauer, beat, akzente, sfx, drop };
}

// ---------- Remotion (Render-Engine) ----------
// Die Komposition liegt in remotion/src/plb/PlbReel.tsx. Gebündelt wird einmal pro Prozess; Medien und Schriften
// eines Reels werden in den public-Ordner des Bundles kopiert (staticFile).
const REMOTION = path.join(ROOT, 'remotion');
const rq = m => require(path.join(REMOTION, 'node_modules', m));
let bundleOrt = null;
async function remotionBundle() {
  if (bundleOrt) return bundleOrt;
  bundleOrt = await rq('@remotion/bundler').bundle({ entryPoint: path.join(REMOTION, 'src/index.ts'), publicDir: path.join(REMOTION, 'public') });
  fs.cpSync(path.join(ROOT, 'assets/fonts'), path.join(bundleOrt, 'public/assets/fonts'), { recursive: true });
  return bundleOrt;
}
function browserPfad() {
  if (process.env.REMOTION_BROWSER) return process.env.REMOTION_BROWSER;
  const lokal = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
  return fs.existsSync(lokal) ? lokal : null; // null: Remotion lädt seine eigene Headless-Shell (GitHub Actions)
}

// Medien für Remotion bereitstellen: Videos als H.264-Proxy (Chrome-tauglich, mit Rotation), Fotos als Kopie.
function medienFuerRemotion(szenen, bundle, job) {
  const ziel = path.join(bundle, 'public', job); fs.mkdirSync(ziel, { recursive: true });
  const fertig = new Map();
  return szenen.map((s, i) => {
    const m = s.medium; if (!m || !m.datei) return s;
    if (!fertig.has(m.datei)) {
      const quelle = path.resolve(ROOT, m.datei), ext = m.typ === 'video' ? '.mp4' : path.extname(quelle);
      const name = `m${fertig.size}${ext}`;
      if (m.typ === 'video' && !/\.mp4$/i.test(quelle)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', quelle, '-an', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(ziel, name)]);
      else fs.copyFileSync(quelle, path.join(ziel, name));
      fertig.set(m.datei, `${job}/${name}`);
    }
    return { ...s, medium: { typ: m.typ, src: fertig.get(m.datei), von: m.von || 0, tempo: m.tempo, fokus: m.fokus } };
  });
}

// ---------- Messung für die Qualitätskontrolle ----------
// Dieselben CSS-Regeln wie in der Remotion-Komposition, im Bot-Browser an den Messpunkten aufgebaut:
// liefert exakte Textboxen (Safe Zones) und Vergrößerungsfaktoren der Bilder. Videos werden dafür als Standbild
// in Originalauflösung eingesetzt, damit die Vergrößerung echt gemessen wird.
function messMedien(szenen, tmp) {
  return szenen.map((s, i) => {
    const m = s.medium; if (!m) return s;
    if (m.typ !== 'video') return { ...s, medium: { ...m, datei: url(m.datei) } };
    const still = path.join(tmp, `still${i}.jpg`);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String((m.von || 0) + .2), '-i', path.resolve(ROOT, m.datei), '-frames:v', '1', '-q:v', '3', still]);
    return { ...s, medium: { ...m, datei: 'file://' + still, video: true } };
  });
}

async function messen(renderer, za, tmp, REEL_CSS) {
  const PLAN = { szenen: messMedien(za.szenen, tmp), fps: FPS, akzente: za.akzente, sicher: REEL_SICHER, logo: LOGO };
  const html = `<style>${REEL_CSS}</style><div id="reel"></div><div id="blitz"></div><div id="vignette"></div>
    <canvas id="korn" width="360" height="640"></canvas>
    <svg width="0" height="0" style="position:absolute"><filter id="mb" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur id="mbx" stdDeviation="0 0"/></filter></svg>
    <script>window.PLAN=${JSON.stringify(PLAN)}</script><script src="${url('src/design/reel-laufzeit.js')}"></script>`;
  await renderer.laden(html, 1080, 1920, tmp);
  const punkte = new Set([0]);
  za.szenen.forEach(s => {
    punkte.add(Math.round((s.start + s.dauer * .5) * FPS));
    for (const x of s.texte || []) punkte.add(Math.round((s.start + Math.min((x.bis ?? s.dauer) - .05, (x.ab || 0) + .9)) * FPS));
  });
  const messungen = [];
  for (const f of [...punkte].sort((a, b) => a - b)) {
    await renderer.page.evaluate(t => window.zeichne(t), f / FPS);
    const m = await renderer.page.evaluate(MESSEN);
    // Videos markieren (eigene Grenze in der QC: Bewegung kaschiert Vergrößerung etwas besser als ein Standbild)
    m.fotos.forEach(ft => { ft.video = /\/still\d+\.jpg$/.test(ft.quelle); });
    messungen.push({ t: +(f / FPS).toFixed(2), ...m });
  }
  return messungen;
}

async function rendereReel(renderer, plan, out) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plb-reel-'));
  const za = zeitachse(plan);
  const REEL_CSS = cssFuer(plan);
  const messungen = await messen(renderer, za, tmp, REEL_CSS);

  // Bild: Remotion rendert die Komposition PlbReel (H.264, ohne Ton)
  const stumm = path.join(tmp, 'bild.mp4');
  const bundle = await remotionBundle();
  const job = 'job-' + path.basename(tmp);
  const inputProps = {
    plan: { fps: FPS, dauer: za.dauer, akzente: za.akzente, look: plan.look, szenen: medienFuerRemotion(za.szenen, bundle, job) },
    css: REEL_CSS.split('file://' + ROOT + '/').join('__STATIC__/'), logo: LOGO,
  };
  const { selectComposition, renderMedia } = rq('@remotion/renderer');
  const browserExecutable = browserPfad();
  const composition = await selectComposition({ serveUrl: bundle, id: 'PlbReel', inputProps, browserExecutable });
  await renderMedia({ composition, serveUrl: bundle, codec: 'h264', crf: 17, pixelFormat: 'yuv420p', muted: true, outputLocation: stumm,
    inputProps, browserExecutable, concurrency: Number(process.env.REMOTION_CONCURRENCY || 2), logLevel: 'error' });
  fs.rmSync(path.join(bundle, 'public', job), { recursive: true, force: true });

  // Ton: Musik im Tempo des Schnitts + Sounddesign, dann Lautheit auf -14 LUFS (Instagram-Referenz)
  const tonPlan = path.join(tmp, 'ton.json'), tonWav = path.join(tmp, 'ton.wav');
  fs.writeFileSync(tonPlan, JSON.stringify({ bpm: plan.bpm, dauer: za.dauer, stimmung: plan.stimmung || 'warm', drop: za.drop, sfx: za.sfx, seed: plan.seed || 7 }));
  if (plan.musik?.datei) {
    // Lizenzierte Musik (z. B. aus medien/musik mit Lizenznachweis): ab plan.musik.start, Schnitte liegen auf den
    // per tools/beat.py erkannten Beats (bpm/erster_beat kommen aus der Analyse).
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(plan.musik.start || 0), '-t', String(za.dauer), '-i', path.resolve(ROOT, plan.musik.datei),
      '-af', `afade=t=out:st=${Math.max(0, za.dauer - 0.6)}:d=0.6`, '-ar', '48000', '-ac', '2', tonWav]);
  } else execFileSync('python3', [path.join(ROOT, 'tools/ton.py'), '--plan', tonPlan, '--out', tonWav]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', stumm, '-i', tonWav, '-filter_complex', '[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]',
    '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);

  // Cover: Frame, in dem der Hook vollständig steht (und im 3:4-Profilraster mittig lesbar ist)
  const coverT = plan.cover_t ?? Math.min(za.szenen[0].dauer - 0.1, 1.0);
  const cover = out.replace(/\.mp4$/, '-cover.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(coverT), '-i', stumm, '-frames:v', '1', '-q:v', '2', cover]);

  fs.rmSync(tmp, { recursive: true, force: true });
  return { video: out, cover, dauer: za.dauer, messungen, zeitachse: { szenen: za.szenen.map(s => ({ start: s.start, dauer: s.dauer, rein: s.rein || 'schnitt' })), bpm: plan.bpm, sfx: za.sfx } };
}

module.exports = { rendereReel, zeitachse, FPS };
