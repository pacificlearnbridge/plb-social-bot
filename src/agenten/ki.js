// Gemeinsamer Zugang zu Claude für alle Agenten: lädt Brand-Guidelines und Rollenbeschreibung in den Auftrag,
// erzwingt JSON nach Schema und zählt die Kosten mit.
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs'), path = require('path');
const { ROOT, config } = require('../util');

const lies = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ROLLEN = { cd: '1-creative-director.md', trends: '2-trend-recherche.md', texter: '3-texter.md', qc: '6-qualitaet.md', analyse: '7-analyse.md' };
const verbrauch = { aufrufe: 0, input: 0, output: 0, suchen: 0 };
let client;

function auftrag(rolle) {
  return `Du arbeitest als Agent in der Content-Agentur von Pacific Learn Bridge.\n\n# Deine Rolle\n${lies('agenten/' + ROLLEN[rolle])}\n\n# Brand-Guidelines (verbindlich)\n${lies('brand-guidelines.md')}`;
}

// content: String oder Liste von Content-Blöcken (Text, Bilder)
async function frage(rolle, content, { schema, effort = 'medium', tools, maxTokens = 16000 } = {}) {
  client ||= new Anthropic();
  const params = {
    model: config.modell, max_tokens: maxTokens,
    betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    system: auftrag(rolle),
    messages: [{ role: 'user', content }],
    output_config: { effort, ...(schema ? { format: { type: 'json_schema', schema } } : {}) },
    ...(tools ? { tools } : {}),
  };
  let r = await client.beta.messages.create(params);
  // Server-Werkzeuge (Websuche) können pausieren: Antwort anhängen und fortsetzen
  for (let i = 0; r.stop_reason === 'pause_turn' && i < 4; i++) {
    params.messages = [...params.messages, { role: 'assistant', content: r.content }];
    r = await client.beta.messages.create(params);
  }
  verbrauch.aufrufe++; verbrauch.input += r.usage?.input_tokens || 0; verbrauch.output += r.usage?.output_tokens || 0;
  verbrauch.suchen += r.usage?.server_tool_use?.web_search_requests || 0;
  if (r.stop_reason === 'refusal') throw new Error(`${rolle}: Anfrage abgelehnt`);
  if (r.stop_reason === 'max_tokens') throw new Error(`${rolle}: Antwort abgeschnitten`);
  const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('');
  return { text, json: schema ? JSON.parse(text) : null, antwort: r };
}

const bildBlock = (datei, mediaType = 'image/jpeg') => ({ type: 'image', source: { type: 'base64', media_type: mediaType, data: fs.readFileSync(datei).toString('base64') } });

// Hilfen für JSON-Schemata
const s = description => ({ type: 'string', description });
const n = description => ({ type: 'number', description });
const obj = (properties, optional = []) => ({ type: 'object', properties, required: Object.keys(properties).filter(k => !optional.includes(k)), additionalProperties: false });
const arr = (items, description) => ({ type: 'array', items, description });
const en = (werte, description) => ({ type: 'string', enum: werte, description });

module.exports = { frage, bildBlock, verbrauch, s, n, obj, arr, en, lies };
