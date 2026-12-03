// Gemeinsamer Browser-Renderer (Playwright/Chromium) für Feed-Grafiken und Reel-Frames.
// Liefert neben der Datei auch Messwerte für die Qualitätskontrolle (Textboxen, Schriftgrößen, Foto-Auflösung).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const { layouts } = require('./feed');
const { ROOT } = require('./marke');

const fileUrl = f => f && 'file://' + path.resolve(ROOT, f);

// Misst alle mit data-qc markierten Elemente der aktuellen Seite.
const MESSEN = () => {
  const r = el => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  // Box des tatsächlichen Textes (nicht des Containers), damit Safe-Zone-Prüfungen genau sind
  const textBox = el => { const rg = document.createRange(); rg.selectNodeContents(el); const b = rg.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; };
  const groesste = el => Math.max(parseFloat(getComputedStyle(el).fontSize), ...[...el.querySelectorAll('*')].map(c => parseFloat(getComputedStyle(c).fontSize)));
  const texte = [...document.querySelectorAll('[data-qc="text"]')].filter(el => getComputedStyle(el).opacity !== '0' && el.offsetParent !== null && el.textContent.trim())
    .map(el => ({ ...textBox(el), schrift: groesste(el), text: el.textContent.trim().replace(/\s+/g, ' ') }));
  const fotos = [...document.querySelectorAll('img[data-qc="foto"]')].filter(el => el.offsetParent !== null).map(el => {
    const b = r(el), nw = el.naturalWidth, nh = el.naturalHeight;
    // object-fit: cover -> sichtbarer Ausschnitt wird um diesen Faktor vergrößert (inkl. CSS-Transform/Zoom)
    const scale = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const faktor = Math.max(el.offsetWidth / nw, el.offsetHeight / nh) * scale;
    return { ...b, quelle: decodeURIComponent(el.src.split('/').slice(-2).join('/')), original: [nw, nh], vergroesserung: +faktor.toFixed(2) };
  });
  return { texte, fotos };
};

class Renderer {
  async start() {
    this.browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
    this.page = await this.browser.newPage({ deviceScaleFactor: 1 });
  }
  async stop() { await this.browser?.close(); }

  async laden(html, w, h, tmpDir) {
    await this.page.setViewportSize({ width: w, height: h });
    const tmp = path.join(tmpDir, `.render-${process.pid}-${Date.now()}.html`);
    fs.writeFileSync(tmp, '<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"></head><body>' + html + '</body></html>');
    await this.page.goto('file://' + path.resolve(tmp), { waitUntil: 'load' });
    await this.page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); });
    fs.unlinkSync(tmp);
  }

  // Eine Feed-Grafik. Gibt { datei, messung } zurück.
  async feed(layout, daten, foto, out) {
    if (!layouts[layout]) throw new Error('Unbekanntes Layout: ' + layout);
    await this.laden(layouts[layout](daten, fileUrl(foto)), 1080, 1350, path.dirname(out));
    const messung = await this.page.evaluate(MESSEN);
    await this.page.screenshot({ path: out, type: 'jpeg', quality: 94 });
    return { datei: out, messung };
  }
}

module.exports = { Renderer, MESSEN, fileUrl };
