const fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');
const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
const TZ = config.zeitzone || 'Europe/Vienna';

// Aktuelles Datum und Uhrzeit in Wien
function jetztWien() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date()).map(x => [x.type, x.value]));
  return { datum: `${p.year}-${p.month}-${p.day}`, minuten: Number(p.hour) * 60 + Number(p.minute) };
}
const heuteWien = () => jetztWien().datum;
function plusTage(datum, n) { const d = new Date(datum + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const TAGE = ['sonntag', 'montag', 'dienstag', 'mittwoch', 'donnerstag', 'freitag', 'samstag'];
const wochentag = datum => TAGE[new Date(datum + 'T12:00:00Z').getUTCDay()];
const slotMinuten = s => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

function ladeJson(f, fallback) {
  const p = path.resolve(ROOT, f);
  if (!fs.existsSync(p)) { if (fallback !== undefined) return fallback; throw new Error('Datei fehlt: ' + f); }
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
function speichereJson(f, data) {
  const p = path.resolve(ROOT, f);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

module.exports = { ROOT, config, jetztWien, heuteWien, plusTage, wochentag, slotMinuten, ladeJson, speichereJson };
