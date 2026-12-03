// Holt lizenzfreies Videomaterial (Pexels-Lizenz: kommerzielle Nutzung erlaubt, keine Namensnennung nötig,
// keine Darstellung als Partnerschule oder als echte Schüler*innen) nach medien/stock/ und trägt es in den Katalog ein.
// Eingabe: medien/stock/wunschliste.json  [{ "url": "https://www.pexels.com/video/<slug>-<id>/", "ort": "Cebu", "beschreibung": "..." }]
// Mit PEXELS_API_KEY (kostenlos) über die offizielle API, sonst über die öffentliche Download-Adresse.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const katalogDatei = path.join(ROOT, 'photos/katalog.json');
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

async function dateiUrl(id) {
  if (process.env.PEXELS_API_KEY) {
    const r = await fetch(`https://api.pexels.com/videos/videos/${id}`, { headers: { Authorization: process.env.PEXELS_API_KEY } });
    if (r.ok) {
      const v = await r.json();
      // bevorzugt 1080p (hoch- oder querkant), sonst die größte Datei unter 4K
      const files = v.video_files.filter(f => f.file_type === 'video/mp4' && Math.max(f.width, f.height) <= 2160).sort((a, b) => Math.abs(Math.min(a.width, a.height) - 1080) - Math.abs(Math.min(b.width, b.height) - 1080));
      return { url: files[0].link, urheber: v.user?.name, seite: v.url };
    }
  }
  return { url: `https://www.pexels.com/download/video/${id}/`, urheber: null, seite: null };
}

(async () => {
  const wunsch = JSON.parse(fs.readFileSync(path.join(ROOT, 'medien/stock/wunschliste.json'), 'utf8'));
  const katalog = JSON.parse(fs.readFileSync(katalogDatei, 'utf8'));
  let neu = 0;
  for (const w of wunsch) {
    const id = (w.url.match(/-(\d+)\/?$/) || [])[1];
    const kid = 'stock-' + id;
    const ziel = path.join(ROOT, 'medien/stock', kid + '.mp4');
    if (katalog.some(k => k.id === kid) && fs.existsSync(ziel)) continue;
    try {
      const { url, urheber, seite } = await dateiUrl(id);
      const tmp = ziel + '.orig';
      execFileSync('curl', ['-sSL', '--fail', '-A', UA, '-o', tmp, url], { stdio: 'inherit' });
      // auf max. 1080 px kurze Seite und 12 s kürzen, damit das Repo klein bleibt
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-t', '12', '-an', '-vf', "scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)'", '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', ziel]);
      fs.unlinkSync(tmp);
      const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', ziel]).toString());
      const { width, height } = info.streams[0];
      { const alt = katalog.findIndex(k => k.id === kid); if (alt >= 0) katalog.splice(alt, 1); }
      katalog.push({ id: kid, datei: `medien/stock/${kid}.mp4`, typ: 'video', von: 0, dauer: +(+info.format.duration).toFixed(1), ort: w.ort || 'Philippinen', ort_bestaetigt: !!w.ort_bestaetigt,
        kategorie: w.kategorie || 'natur', beschreibung: w.beschreibung, groesse: `${width}x${height}`, hd: Math.min(width, height) >= 1080, personen: !!w.personen,
        quelle: `Pexels (${seite || w.url})${urheber ? ', Video: ' + urheber : ''}, Pexels-Lizenz`, stock: true, ...(w.personen ? { einverstaendnis: 'Stock-Model-Release laut Pexels; nie als Schüler*innen darstellen' } : {}) });
      neu++; console.log('geholt:', kid, `${width}x${height}`);
    } catch (e) { console.log(`::warning::${w.url} nicht geholt: ${e.message}`); }
  }
  fs.writeFileSync(katalogDatei, JSON.stringify(katalog, null, 2) + '\n');
  console.log(`${neu} neue Clips.`);
})();
