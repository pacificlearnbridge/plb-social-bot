// Nimmt neue eigene Fotos aus photos/eigene/ automatisch in den Katalog auf (Beschreibung durch Claude).
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const Anthropic = require('@anthropic-ai/sdk');
const { ROOT, ladeJson, speichereJson } = require('./util');

const schema = {
  type: 'object', additionalProperties: false, required: ['ort', 'kategorie', 'beschreibung', 'personen'],
  properties: {
    ort: { type: 'string', description: 'Cebu, Boracay oder "Philippinen", wenn unklar' },
    kategorie: { type: 'string', enum: ['insel', 'natur', 'campus', 'unterricht', 'menschen', 'essen', 'zimmer', 'ausflug', 'sonstiges'] },
    beschreibung: { type: 'string', description: 'Kurze deutsche Bildbeschreibung, max. 100 Zeichen' },
    personen: { type: 'boolean', description: 'Sind Menschen erkennbar (Gesicht)?' },
  },
};

async function katalogAktualisieren(modell) {
  // Eigene Fotos (photos/eigene/) und echte Videoclips (medien/videos/) – Videos sind das beste Material für Reels.
  const quellen = [['photos/eigene', /\.(jpe?g|png)$/i], ['medien/videos', /\.(mp4|mov|m4v)$/i]];
  const katalog = ladeJson('photos/katalog.json');
  const bekannt = new Set(katalog.map(k => k.datei));
  const neu = quellen.flatMap(([d, re]) => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => re.test(f) && !bekannt.has(`${d}/${f}`)).map(f => `${d}/${f}`) : []);
  if (!neu.length) return;
  const client = new Anthropic();
  for (const datei of neu) {
    const f = path.basename(datei), video = datei.startsWith('medien/videos');
    const tmp = path.join(require('os').tmpdir(), 'plb-vorschau.jpg');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...(video ? ['-ss', '1'] : []), '-i', path.join(ROOT, datei), '-frames:v', '1', '-vf', "scale='min(1568,iw)':-2", '-q:v', '4', tmp]);
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path.join(ROOT, datei)]).toString().trim().split(',').map(Number);
    const dauer = video ? +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(ROOT, datei)]).toString().trim() : undefined;
    try {
      const r = await client.messages.create({
        model: modell, max_tokens: 4000, output_config: { effort: 'low', format: { type: 'json_schema', schema } },
        messages: [{ role: 'user', content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: fs.readFileSync(tmp).toString('base64') } },
          { type: 'text', text: (video ? 'Das ist ein Standbild aus einem Video' : 'Das ist ein Foto') + ' für die Social-Media-Posts einer Sprachreise-Agentur (Englisch lernen auf Cebu und Boracay, Philippinen). Beschreibe es für den Katalog.' },
        ] }],
      });
      const d = JSON.parse(r.content.filter(b => b.type === 'text').map(b => b.text).join(''));
      const id = 'eigen-' + f.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      katalog.push({ id, datei, ...d, ...(video ? { typ: 'video', dauer, von: 0 } : {}), groesse: `${w}x${h}`, hd: Math.min(w, h) >= 1080, eigenes_foto: true,
        quelle: 'eigenes Material (von Bahar hochgeladen)', einverstaendnis: d.personen ? 'von Bahar hochgeladen (Einverständnis der Personen zu bestätigen)' : 'keine Personen', ort_bestaetigt: false });
      console.log('Neues Foto im Katalog:', id, '-', d.beschreibung);
    } catch (e) { console.error('Foto konnte nicht beschrieben werden:', f, e.message); }
  }
  speichereJson('photos/katalog.json', katalog);
}

module.exports = { katalogAktualisieren };
