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

  // Reel: szenen = [{foto, titel, kicker, logo}] -> MP4 mit langsamem Zoom, 3 s pro Szene
  async reel(szenen, out, { sek = 3, fps = 30 } = {}) {
    const dir = path.dirname(out), base = path.basename(out, '.mp4'), parts = [];
    for (const [i, s] of szenen.entries()) {
      const layer = await this.shot(templates.reel_text({ ...s, oben: true }, null, logo), path.join(dir, `${base}-t${i}.png`), { w: 1080, h: 1920, transparent: true });
      const clip = path.join(dir, `${base}-c${i}.mp4`);
      const z = i % 2 ? `'1.12-0.0012*on'` : `'1+0.0012*on'`;
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', path.resolve(ROOT, s.foto), '-i', layer, '-filter_complex',
        `[0:v]scale=2160:3840:force_original_aspect_ratio=increase,crop=2160:3840,zoompan=z=${z}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${sek * fps}:s=1080x1920:fps=${fps}[bg];[bg][1:v]overlay=0:0,format=yuv420p`,
        '-t', String(sek), '-r', String(fps), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', clip]);
      parts.push(clip); fs.unlinkSync(layer);
    }
    const list = path.join(dir, `${base}-list.txt`);
    fs.writeFileSync(list, parts.map(f => `file '${path.resolve(f)}'`).join('\n'));
    // Instagram verlangt eine Tonspur nicht, aber manche Player schon: stille AAC-Spur anhängen
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
      '-shortest', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
    for (const f of [...parts, list]) fs.unlinkSync(f);
    const cover = out.replace(/\.mp4$/, '-cover.jpg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.5', '-i', out, '-frames:v', '1', '-q:v', '2', cover]);
    return { video: out, cover };
  }
}

module.exports = { Renderer };
