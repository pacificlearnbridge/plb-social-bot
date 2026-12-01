// Nimmt neue eigene Fotos aus photos/eigene/ automatisch in den Katalog auf (Beschreibung durch Claude).
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const Anthropic = require('@anthropic-ai/sdk');
const { ROOT, ladeJson, speichereJson } = require('./util');

const schema = {
  type: 'object', additionalProperties: false, required: ['ort', 'kategorie', 'beschreibung'],
  properties: {
    ort: { type: 'string', description: 'Cebu, Boracay oder "Philippinen", wenn unklar' },
    kategorie: { type: 'string', enum: ['insel', 'natur', 'campus', 'unterricht', 'menschen', 'essen', 'zimmer', 'ausflug', 'sonstiges'] },
    beschreibung: { type: 'string', description: 'Kurze deutsche Bildbeschreibung, max. 100 Zeichen' },
  },
};

async function katalogAktualisieren(modell) {
  const dir = path.join(ROOT, 'photos/eigene');
  if (!fs.existsSync(dir)) return;
  const katalog = ladeJson('photos/katalog.json');
  const bekannt = new Set(katalog.map(k => k.datei));
  const neu = fs.readdirSync(dir).filter(f => /\.(jpe?g|png)$/i.test(f) && !bekannt.has(`photos/eigene/${f}`));
  if (!neu.length) return;
  const client = new Anthropic();
  for (const f of neu) {
    const datei = `photos/eigene/${f}`;
    const tmp = path.join(require('os').tmpdir(), 'plb-vorschau.jpg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(ROOT, datei), '-vf', "scale='min(1568,iw)':-2", '-q:v', '4', tmp]);
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path.join(ROOT, datei)]).toString().trim().split(',').map(Number);
    try {
      const r = await client.messages.create({
        model: modell, max_tokens: 4000, output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(tmp).toString('base64') } },
          { type: 'text', text: 'Das ist ein Foto für die Social-Media-Posts einer Sprachreise-Agentur (Englisch lernen auf Cebu und Boracay, Philippinen). Beschreibe es für den Fotokatalog.' },
        ] }],
      });
      const d = JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
      const id = 'eigen-' + f.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      katalog.push({ id, datei, ...d, groesse: `${w}x${h}`, hd: Math.min(w, h) >= 740, eigenes_foto: true });
      console.log('Neues Foto im Katalog:', id, '-', d.beschreibung);
    } catch (e) { console.error('Foto konnte nicht beschrieben werden:', f, e.message); }
  }
  speichereJson('photos/katalog.json', katalog);
}

module.exports = { katalogAktualisieren };
