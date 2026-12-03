// Agent 2: Trend-Recherche. Sucht im Web nach aktuellen, belegbaren Formaten und legt sie mit Quelle und Datum ab.
const fs = require('fs'), path = require('path');
const { frage, verbrauch, s, obj, arr, en } = require('./ki');
const { ROOT, ladeJson, speichereJson, plusTage } = require('../util');

const SCHEMA = obj({
  trends: arr(obj({
    id: s('kurze ID, z. B. "lately-on-my-sd-card"'), name: s('Name des Formats/Trends'), beschreibung: s('was passiert in dem Format, 1 bis 2 Sätze'),
    adaption_fuer_plb: s('konkrete Idee, wie Pacific Learn Bridge das eigenständig umsetzt'),
    quelle_url: s('URL, auf der der Trend beschrieben ist'), quelle_datum: s('Datum der Quelle (JJJJ-MM-TT) oder "unbekannt"'),
    beleg: s('kurze Stelle aus der Quelle, max. 25 Wörter'), sicherheit: en(['hoch', 'mittel', 'niedrig'], 'wie gut belegt'),
    lizenzhinweis: s('z. B. "Sound nur in der Instagram-App", leer wenn nichts'),
    reel_format: en(['tagebuch', 'kino', 'lektion', 'pov', 'trend', 'keins'], 'passende Reel-Komposition'),
  }), '3 bis 6 Trends'),
  nicht_gefunden: s('was gesucht, aber nicht belegt werden konnte'),
});

async function trendRecherche(datum) {
  const datei = path.join('strategie/trends', datum + '.json');
  if (fs.existsSync(path.join(ROOT, datei))) return ladeJson(datei);
  const frueher = [];
  for (let i = 1; i <= 7; i++) { const f = path.join('strategie/trends', plusTage(datum, -i) + '.json'); if (fs.existsSync(path.join(ROOT, f))) frueher.push(...ladeJson(f).trends.map(t => t.name)); }
  const recherche = await frage('trends', `Heute ist ${datum}. Recherchiere aktuelle Instagram-Reels- und TikTok-Formate, Travel-Content-Trends,
Hooks, Schnitttechniken und Ästhetiken, die für junge deutschsprachige Gap-Year-Leute relevant sind, und was Bildungs- und
Sprachreise-Marken (z. B. EF) gerade machen. Bevorzuge Quellen der letzten 30 Tage. Bereits bekannte Trends (nicht wiederholen):
${[...new Set(frueher)].join(', ') || 'keine'}.
Schreibe für jeden Fund: Name, Beschreibung, URL, Datum der Quelle und eine kurze wörtliche Stelle als Beleg. Nichts erfinden.`,
  { effort: 'medium', tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: 6 }] });
  const { json } = await frage('trends', `Übertrage diese Recherche vom ${datum} in das Schema. Übernimm nur Trends mit URL.
Lass Trends weg, die nur mit fremden Marken, Liedern oder Gesichtern funktionieren, oder markiere sie im Lizenzhinweis.\n\n${recherche.text}`,
  { schema: SCHEMA, effort: 'low' });
  const bericht = { datum, gefunden_am: new Date().toISOString(), ...json };
  speichereJson(datei, bericht);
  console.log(`Trends: ${json.trends.length} gefunden (${verbrauch.suchen} Websuchen)`);
  return bericht;
}

module.exports = { trendRecherche };
