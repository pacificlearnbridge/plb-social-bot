// Agent 1: Creative Director. Plant den Tag: Säule, Format, Vorlage, Idee, Material, mit Blick auf Mix, Historie,
// Trends und Performance.
const fs = require('fs'), path = require('path');
const { frage, s, obj, arr, en } = require('./ki');
const { ROOT, ladeJson } = require('../util');

const SAEULEN = { lifestyle: 0.40, trend: 0.25, bildung: 0.20, vertrauen: 0.10, promotion: 0.05 };
const VORLAGEN = {
  bild: ['titelbild', 'rahmen', 'statement'],
  karussell: ['lektion-karussell', 'geschichte-karussell'],
  reel: ['tagebuch', 'kino', 'lektion', 'pov', 'humor', 'geschichte', 'trend'],
};

function mixStand(historie) {
  const letzte = historie.filter(h => h.status !== 'abgelehnt').slice(-28);
  const zaehl = Object.fromEntries(Object.keys(SAEULEN).map(k => [k, 0]));
  letzte.forEach(h => { if (zaehl[h.saeule] !== undefined) zaehl[h.saeule]++; });
  const n = Math.max(1, letzte.length);
  return Object.entries(SAEULEN).map(([k, ziel]) => ({ saeule: k, ziel: Math.round(ziel * 100), ist: Math.round(zaehl[k] / n * 100), luecke: +(ziel - zaehl[k] / n).toFixed(2) }))
    .sort((a, b) => b.luecke - a.luecke);
}

const katalogKurz = katalog => katalog.map(({ id, ort, ort_bestaetigt, kategorie, beschreibung, groesse, personen, typ }) => ({ id, typ: typ || 'foto', ort, ort_bestaetigt: !!ort_bestaetigt, kategorie, beschreibung, groesse, personen: !!personen }));

async function planeTag({ datum, formate, slots, historie, trends, performance, katalog }) {
  const brief = obj({
    slot: s('Uhrzeit, z. B. "12:00"'), saeule: en(Object.keys(SAEULEN), 'Inhaltssäule'), format: en(['reel', 'karussell', 'bild'], 'Format, wie im Wochenplan vorgegeben'),
    vorlage: en([...new Set(Object.values(VORLAGEN).flat())], 'Layout (bild), Karussell-Art oder Reel-Format'),
    idee: s('die Idee in einem Satz'), hook_richtung: s('worauf der Hook zielt, ohne ihn auszuformulieren'), gefuehl: s('Gefühl, das bleiben soll'),
    material: arr(obj({ id: s('Foto-ID aus dem Katalog'), grund: s('warum dieses Bild') }), 'Fotos in sinnvoller Reihenfolge, Reels 5 bis 10'),
    trend_bezug: s('ID aus dem Trend-Bericht oder leer'), begruendung: s('warum heute, welche Lücke im Mix'),
  });
  const schema = obj({ briefs: arr(brief, 'genau ein Brief pro Slot'), notiz_an_bahar: s('optional: was dem Bot an Material fehlt, sonst leer') });
  const zuletzt = historie.slice(-30).map(h => ({ datum: h.datum, format: h.format, vorlage: h.vorlage, saeule: h.saeule, idee: h.idee, hook: h.hook, fotos: h.fotos }));
  const { json } = await frage('cd', `Plane die Posts für ${datum}.
Slots und Formate (Wochenplan, nicht ändern): ${slots.map((sl, i) => `${sl} = ${formate[i]}`).join(', ')}
Erlaubte Vorlagen je Format: ${JSON.stringify(VORLAGEN)}

Stand des Inhaltsmix (letzte 28 Posts, größte Lücke zuerst): ${JSON.stringify(mixStand(historie))}
Letzte Posts (nichts davon wiederholen, Layout nicht wie der Vorgänger): ${JSON.stringify(zuletzt)}
Trend-Bericht von heute: ${JSON.stringify(trends?.trends || [])}
Performance-Erkenntnisse: ${JSON.stringify(performance?.empfehlungen || 'noch keine Daten')}
Themenideen von Bahar: ${fs.existsSync(path.join(ROOT, 'themen.md')) ? fs.readFileSync(path.join(ROOT, 'themen.md'), 'utf8') : ''}

Material (Katalog). Vollbild nur, wenn das Foto groß genug ist (Breite ≥ 1080 bei Feed, sonst Vorlage rahmen/statement):
${JSON.stringify(katalogKurz(katalog))}`, { schema, effort: 'high' });
  return json;
}

module.exports = { planeTag, SAEULEN, VORLAGEN, mixStand };
