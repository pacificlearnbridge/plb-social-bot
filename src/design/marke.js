// Pacific Learn Bridge – Design-Tokens und gemeinsames CSS für Feed-Posts und Reels.
// Alle Werte stammen aus brand-guidelines.md. Wer hier etwas ändert, ändert es auch dort.
const fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const FONTS = 'file://' + path.join(ROOT, 'assets/fonts') + '/';
const LOGO = fs.readFileSync(path.join(ROOT, 'assets/logo.svg'), 'utf8');

const FARBEN = {
  tinte: '#14201f',     // Text auf hellem Grund, dunkle Flächen
  papier: '#f3ede3',    // heller Grund (warmes Off-White, kein reines Weiß)
  sand: '#c1b5a4',      // Logo-Sand, Linien, Sekundärtext auf Dunkel
  lagune: '#0f6f68',    // gedämpftes Türkis, nur Akzent (max. 10 % der Fläche)
  sonne: '#e3a94b',     // warmes Gold für Markierungen (ersetzt das gesättigte Gelb)
  nebel: '#93a7a8',     // Logo-Graublau
};

// Feed 1080x1350 (4:5). Im Profilraster zeigt Instagram einen 3:4-Ausschnitt, daher bleiben
// Schlüsselelemente in der mittleren Zone (x 34..1046) und mindestens 64 px vom Rand.
const RASTER = { breite: 1080, hoehe: 1350, rand: 72, raster_sicher_x: 34 };
// Reels 1080x1920: Instagram-Oberfläche verdeckt oben ~220 px, unten ~420 px, rechts ~150 px (Buttons).
const REEL_SICHER = { oben: 230, unten: 430, links: 72, rechts: 160 };

const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// *Wort* = kursive Betonung (Instrument Serif Italic). Nur ein betonter Teil pro Headline.
const betont = s => escHtml(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');

const BASIS_CSS = `
@font-face{font-family:'Instrument Serif';font-style:normal;font-weight:400;font-display:block;src:url('${FONTS}InstrumentSerif-normal-400.woff2') format('woff2')}
@font-face{font-family:'Instrument Serif';font-style:italic;font-weight:400;font-display:block;src:url('${FONTS}InstrumentSerif-italic-400.woff2') format('woff2')}
@font-face{font-family:'Inter Tight';font-style:normal;font-weight:300 800;font-display:block;src:url('${FONTS}InterTight-variabel.woff2') format('woff2')}
@font-face{font-family:'Caveat';font-style:normal;font-weight:500;font-display:block;src:url('${FONTS}Caveat-normal-500.woff2') format('woff2')}
:root{--tinte:${FARBEN.tinte};--papier:${FARBEN.papier};--sand:${FARBEN.sand};--lagune:${FARBEN.lagune};--sonne:${FARBEN.sonne};--nebel:${FARBEN.nebel}}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter Tight',sans-serif;color:var(--tinte);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;font-feature-settings:"ss01","cv11"}
.serif{font-family:'Instrument Serif',serif;font-weight:400;letter-spacing:-.01em}
.serif em,em.serif{font-style:italic}
.label{font-family:'Inter Tight';font-weight:600;font-size:19px;letter-spacing:.2em;text-transform:uppercase}
.notiz{font-family:'Caveat',cursive;font-weight:500}
/* PLB-Look: zurückhaltende Farbkorrektur. Wärme, leicht angehobene Schatten, weniger Sättigung. */
.grade{filter:contrast(1.04) saturate(.86) sepia(.07) brightness(1.02)}
.grade-wrap{position:absolute;inset:0;overflow:hidden}
.grade-wrap::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,196,140,.10),rgba(40,30,20,.06));mix-blend-mode:soft-light;pointer-events:none}
.korn{position:absolute;inset:0;pointer-events:none;opacity:.07;mix-blend-mode:overlay;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.marke{display:flex;align-items:center;gap:12px}
.marke svg{height:30px;width:auto}
.marke.mono svg path{fill:currentColor}
.marke span{font-weight:600;font-size:16px;letter-spacing:.22em;text-transform:uppercase}
`;

// Auf Fotos und dunklen Flächen einfarbige Bildmarke (in Schriftfarbe), auf Papier die farbige Originalmarke.
const marke = (farbe = '#fff') => `<div class="marke${/^#(fff|f3ede3)/i.test(farbe) ? ' mono' : ''}" style="color:${farbe}">${LOGO.replace('<svg', '<svg aria-hidden="true"')}<span>Pacific Learn Bridge</span></div>`;

module.exports = { ROOT, FARBEN, RASTER, REEL_SICHER, BASIS_CSS, LOGO, escHtml, betont, marke };
