// Rendert Bildposts, Karussells (1080x1350 JPG) und Reels (1080x1920 MP4) aus den Marken-Vorlagen.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const { templates } = require('./templates');

const ROOT = path.join(__dirname, '..');
const logo = fs.readFileSync(path.join(ROOT, 'assets/logo.svg'), 'utf8');
const fileUrl = f => f && 'file://' + path.resolve(ROOT, f);

class Renderer {
  async start() {
    this.browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    this.page = await this.browser.newPage({ deviceScaleFactor: 1 });
  }
  async stop() { await this.browser?.close(); }

  async shot(html, out, { w = 1080, h = 1350, transparent = false } = {}) {
    await this.page.setViewportSize({ width: w, height: h });
    const tmp = out.replace(/\.\w+$/, '.tmp.html');
    fs.writeFileSync(tmp, '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"></head><body>' + html + '</body></html>');
    await this.page.goto('file://' + path.resolve(tmp), { waitUntil: 'networkidle' });
    await this.page.evaluate(() => document.fonts.ready);
    await this.page.screenshot({ path: out, type: transparent ? 'png' : 'jpeg', ...(transparent ? { omitBackground: true } : { quality: 92 }) });
    fs.unlinkSync(tmp);
    return out;
  }

  // Einzelbild: vorlage = destination | tipp | fakt | angebot | campus
  async bild(vorlage, daten, foto, foto2, out) {
    return this.shot(templates[vorlage](daten, fileUrl(foto), logo, fileUrl(foto2)), out);
  }

  // Karussell: folien = [{vorlage, daten, foto}]
  async karussell(folien, outPrefix) {
    const files = [];
    for (const [i, f] of folien.entries()) files.push(await this.shot(templates[f.vorlage](f.daten, fileUrl(f.foto), logo), `${outPrefix}-${i + 1}.jpg`));
    return files;
  }

  // Reel: szenen = [{foto, titel, kicker, logo}] -> MP4 mit langsamem Zoom, weichen Übergängen und Musik
  // Querformat-Fotos werden nicht hart beschnitten: das ganze Foto steht in der Mitte, dahinter eine
  // unscharfe, abgedunkelte Vergrößerung (so bleiben Gesichter und Gruppen vollständig im Bild).
  async reel(szenen, out, { sek = 2.1, fps = 30, uebergang = 0.3, musik } = {}) {
    const dir = path.dirname(out), base = path.basename(out, '.mp4'), parts = [];
    for (const [i, s] of szenen.entries()) {
      const layer = await this.shot(templates.reel_text({ ...s, oben: true }, null, logo), path.join(dir, `${base}-t${i}.png`), { w: 1080, h: 1920, transparent: true });
      const clip = path.join(dir, `${base}-c${i}.mp4`);
      const foto = path.resolve(ROOT, s.foto);
      const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', foto]).toString().trim().split(',').map(Number);
      const hoch = w / h <= 0.8 || (['insel', 'natur'].includes(s.kategorie) && h >= 700);
      const bg = hoch
        ? `[0:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840[still]`
        : `[0:v]split[a][b];[a]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,boxblur=40:2,eq=brightness=-0.12:saturation=1.1[blur];` +
          `[b]scale=2160:-2[fg];[blur][fg]overlay=0:(H-h)/2-160[still]`;
      const z = i % 2 ? `'1.10-0.0015*on'` : `'1+0.0015*on'`;
      const d = sek + uebergang;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', foto, '-i', layer, '-filter_complex',
        `${bg};[still]colorbalance=rs=.07:gs=.02:bs=-.07:rm=.04:bm=-.05:rh=.04:bh=-.04,eq=saturation=1.12:contrast=.97[warm];[warm]zoompan=z=${z}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.ceil(d * fps)}:s=1080x1920:fps=${fps}[v];[v][1:v]overlay=0:0,format=yuv420p`,
        '-t', String(d), '-r', String(fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', clip]);
      parts.push(clip); fs.unlinkSync(layer);
    }
    // Szenen mit kurzer Überblendung verbinden
    const inputs = parts.flatMap(f => ['-i', f]);
    let chain = '', prev = '[0:v]';
    for (let i = 1; i < parts.length; i++) {
      const lbl = i === parts.length - 1 ? '[vout]' : `[x${i}]`;
      chain += `${prev}[${i}:v]xfade=transition=fade:duration=${uebergang}:offset=${(i * sek).toFixed(2)}${lbl};`;
      prev = lbl;
    }
    if (parts.length === 1) chain = '[0:v]null[vout];';
    const gesamt = parts.length * sek + uebergang;
    const audio = musik && fs.existsSync(path.resolve(ROOT, musik))
      ? ['-i', path.resolve(ROOT, musik)]
      : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'];
    const ai = parts.length;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, ...audio, '-filter_complex',
      `${chain}[${ai}:a]atrim=0:${gesamt},afade=t=out:st=${(gesamt - 1.2).toFixed(2)}:d=1.2,asetpts=PTS-STARTPTS[aout]`,
      '-map', '[vout]', '-map', '[aout]', '-t', String(gesamt), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]);
    for (const f of parts) fs.unlinkSync(f);
    const cover = out.replace(/\.mp4$/, '-cover.jpg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.5', '-i', out, '-frames:v', '1', '-q:v', '2', cover]);
    return { video: out, cover };
  }
}

module.exports = { Renderer };
