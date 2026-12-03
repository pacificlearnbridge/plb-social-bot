// Erstellt Texte und Fotoauswahl für einen Post mit Claude (Anthropic API).
const Anthropic = require('@anthropic-ai/sdk');
const fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..');

const FAKTEN = `
Pacific Learn Bridge (pacificlearnbridge.com) ist eine österreichische Agentur (Gründerin: Bahar Koblbauer, Ansfelden).
Sie vermittelt Schülerinnen, Schüler, Studierende, Berufstätige und Familien aus ganz Europa an Partner-Sprachschulen auf den Philippinen.
Ziele: Cebu (Schulen CIA, CG Banilad, CG Sparta) und Boracay (Boracay Coco).
Kurse: General English, IELTS- und TOEIC-Vorbereitung, Business English. Einzelunterricht (1:1) und Kleingruppen.
Dauer ab 4 Wochen, Start das ganze Jahr, für alle Altersgruppen.
Alles inklusive: Zimmer direkt am Campus (Einzelzimmer oder geteilt mit 2 bis 4 Personen), 3 Mahlzeiten am Tag als Buffet, 7 Tage die Woche.
Kostenlose Nutzung der Campus-Einrichtungen: Pool, Gym, Freizeitraum, Shop, Lernräume, Bibliothek, Mensa, Krankenstation.
Formalitäten wie Studienerlaubnis und Visumverlängerung werden erledigt.
Am Wochenende: Ausflüge, Strände, tropische Natur. Mitschüler aus der ganzen Welt.
Englisch ist auf den Philippinen neben Filipino Amtssprache.
Persönliche Beratung auf Deutsch, kostenlos; Kontakt über die Website.`;

const REGELN = `
Du bist Social-Media-Redakteur von Pacific Learn Bridge. Du schreibst auf Deutsch (Du-Form, österreichfreundlich, kein Behördendeutsch).
Ziel ist Reichweite und neue Follower auf Instagram. Stil: inspirierend, jung, positiv, energiegeladen, wie große Sprachreise-Marken,
aber persönlich und ehrlich. Erste Zeile der Caption ist ein starker Hook. Kurze Absätze, passende Emojis (sparsam), klarer Aufruf
am Ende (z. B. "Infos & kostenlose Beratung: Link in Bio", "Speichern für später", "Teile das mit deiner Gap-Year-Begleitung"). 6 bis 10 Hashtags, Mischung aus groß und
nischig (z. B. #Sprachreise #EnglischLernen #GapYear #Philippinen #Cebu #Boracay #Auslandsaufenthalt #IELTS).
Strenge Regeln:
- Fordere nie dazu auf, ein Stichwort zu kommentieren oder eine DM zu schicken (z. B. "Kommentiere INFO"), weil niemand die Antworten betreuen kann. Hauptaufruf ist immer "Link in Bio".
- Verwende nur Fakten aus der Faktenliste. Erfinde keine Preise, Zahlen, Statistiken, Rabatte, Fristen, Kundenstimmen oder Zitate echter Personen.
- Keine Versprechen wie "garantiert fließend in 4 Wochen".
- Englisch-Tipps müssen sprachlich korrekt sein und typische Fehler von Deutschsprachigen behandeln.
- Fotos mit eigenes_foto=true sind echte Fotos von Bahar: bevorzuge sie, wenn sie passen.
- Wähle Fotos nur aus dem Fotokatalog (über die id) und nur passend zur Beschreibung. Nimm keine Fotos aus der Liste "kürzlich benutzt".
- Für Vollbild-Formate (Reel, Destination, Karussell-Titel, Angebot) bevorzuge Fotos mit hd=true.
- Halte dich genau an die Längenangaben, die Texte stehen auf Grafiken.
Fotoauswahl (sehr wichtig für die Wirkung):
- Jedes Foto muss genau das zeigen, was der Text auf derselben Grafik oder Szene sagt. "Strand" braucht ein Strandfoto,
  "Unterricht" ein Unterrichtsfoto, "Pool" ein Poolfoto. Wenn kein passendes Foto da ist, formuliere den Text um, damit er zum Foto passt.
- Menschen auf dem Foto sollen zur Zielgruppe passen. Es gibt kaum Fotos von Familien mit Kindern: zeige für Familien lieber
  Orte (Strand, Pool, Zimmer, Mensa, Campus) als Gruppen junger Erwachsener.
- Für Reels und Vollbild-Formate nur Fotos mit hd=true. Nimm im Reel kein Foto zweimal und wechsle die Motive (Insel, Unterricht, Campus, Menschen).
- Die erste Reel-Szene braucht das stärkste, farbigste Foto (z. B. Luftbild, Strand, Pool), weil sie über das Weiterscrollen entscheidet.`;

const s = (description) => ({ type: 'string', description });
const obj = (properties) => ({ type: 'object', properties, required: Object.keys(properties), additionalProperties: false });
const arr = (items, description) => ({ type: 'array', items, description });
const BASIS = { thema: s('Thema in wenigen Worten (zur Vermeidung von Wiederholungen)'), zielgruppe: s('Schüler/Gap Year, Studierende oder Familien'), caption: s('Beschreibungstext mit Hook, Absätzen, Aufruf und Hashtags am Ende') };

const FORMATE = {
  reel: {
    info: 'Reel (Kurzvideo, 4 bis 5 Szenen à 3 Sekunden, Text groß im Bild). Erste Szene ist ein starker Hook (z. B. "POV: ...", "Niemand sagt dir, dass ...", "So sieht ein Tag ... aus"). Letzte Szene ist ein Aufruf.',
    schema: obj({ ...BASIS, szenen: arr(obj({ kicker: s('optional, max. 3 Wörter, sonst leer'), titel: s('max. 45 Zeichen'), foto_id: s('id aus dem Fotokatalog, hd=true, zeigt genau das, was der Titel sagt') }), '4 bis 5 Szenen') }),
  },
  karussell: {
    info: 'Karussell mit Titelfolie (Hook), 4 bis 5 Inhaltsfolien (nummerierte Punkte, z. B. "5 Gründe ...", "4 Fehler ...", "Checkliste ...") und Schlussfolie mit Aufruf. Inhalte sollen nützlich sein, damit sie gespeichert werden.',
    schema: obj({ ...BASIS,
      titel: obj({ kicker: s('max. 3 Wörter'), titel: s('Hook, max. 60 Zeichen'), anzahl: s('z. B. "5 Gründe"'), foto_id: s('id') }),
      punkte: arr(obj({ titel: s('max. 45 Zeichen'), text: s('max. 120 Zeichen'), foto_id: s('id') }), '4 bis 5 Punkte'),
      schluss: obj({ kicker: s('max. 2 Wörter'), titel: s('max. 45 Zeichen'), aktionen: arr(s('max. 32 Zeichen, mit einem Emoji am Anfang'), 'genau 3 Aufrufe') }) }),
  },
  destination: {
    info: 'Bildpost Destination: Vollbild-Foto von Cebu oder Boracay mit großer Headline, die Lust auf den Ort macht.',
    schema: obj({ ...BASIS, ort: s('z. B. "Boracay, Philippinen"'), kicker: s('max. 3 Wörter'), titel: s('max. 50 Zeichen'), text: s('max. 110 Zeichen'), foto_id: s('id') }),
  },
  tipp: {
    info: 'Bildpost Englisch-Tipp: ein typischer Fehler von Deutschsprachigen, falsch und richtig gegenübergestellt.',
    schema: obj({ ...BASIS, label: s('z. B. "Englisch-Tipp"'), titel: s('max. 55 Zeichen, neugierig machend'), falsch: s('falscher englischer Satz, max. 28 Zeichen'), richtig: s('richtiger englischer Satz, max. 28 Zeichen'), hinweis: s('max. 22 Zeichen, z. B. "Speichern & teilen 🔖"'), foto_id: s('id, am besten Unterricht') }),
  },
  fakt: {
    info: 'Bildpost "Wusstest du?": ein überraschender, wahrer Fakt aus der Faktenliste über Philippinen, Campusleben oder Sprachaufenthalt.',
    schema: obj({ ...BASIS, kicker: s('z. B. "Wusstest du?"'), titel: s('max. 60 Zeichen'), text: s('max. 140 Zeichen'), cta: s('max. 18 Zeichen'), foto_id: s('id') }),
  },
  angebot: {
    info: 'Bildpost Angebot/Aufruf: Leistungen des Sprachaufenthalts und Aufruf zur kostenlosen Beratung (keine Preise).',
    schema: obj({ ...BASIS, kicker: s('max. 3 Wörter'), titel: s('max. 50 Zeichen'), punkte: arr(s('max. 24 Zeichen'), 'genau 6 Leistungen'), cta: s('max. 24 Zeichen'), foto_id: s('id, passend zur Zielgruppe (für Familien lieber Ort/Campus als junge Gruppen)') }),
  },
  campus: {
    info: 'Bildpost Campusleben: Wohnen, Essen, Freizeit am Campus; spricht auch Familien an.',
    schema: obj({ ...BASIS, kicker: s('max. 2 Wörter'), titel: s('max. 50 Zeichen'), text: s('max. 120 Zeichen'), tags: arr(s('max. 12 Zeichen'), 'genau 3 Stichworte'), foto_id: s('id, großes Foto'), foto2_id: s('id, kleines rundes Foto, anderes Motiv') }),
  },
};

async function erstelleInhalt({ format, datum, zielgruppe, katalog, kuerzlich, letzteThemen, modell }) {
  const f = FORMATE[format];
  if (!f) throw new Error('Unbekanntes Format: ' + format);
  if (process.env.PLB_DEMO) return { daten: JSON.parse(fs.readFileSync(path.join(__dirname, 'demo.json'), 'utf8'))[format], usage: null };
  const themen = fs.existsSync(path.join(ROOT, 'themen.md')) ? fs.readFileSync(path.join(ROOT, 'themen.md'), 'utf8') : '';
  const client = new Anthropic();
  const prompt = `Datum des Posts: ${datum} (berücksichtige Jahreszeit, Ferien, Matura, Studienstart, Feiertage in Österreich/Deutschland, wenn es passt).
Format: ${format}. ${f.info}
Zielgruppe dieses Posts: ${zielgruppe}.

Faktenliste:${FAKTEN}

Themenideen von Bahar (dürfen genutzt werden):
${themen}

Zuletzt verwendete Themen (nicht wiederholen):
${letzteThemen.map(t => '- ' + t).join('\n') || '- keine'}

Fotokatalog (JSON):
${JSON.stringify(katalog.map(({ id, ort, kategorie, beschreibung, hd, eigenes_foto }) => ({ id, ort, kategorie, beschreibung, hd, eigenes_foto: !!eigenes_foto })))}

Kürzlich benutzte Fotos (nicht nehmen): ${kuerzlich.join(', ') || 'keine'}

Erstelle jetzt den Post als JSON.`;

  const response = await client.beta.messages.create({
    model: modell,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: f.schema } },
    system: REGELN,
    messages: [{ role: 'user', content: prompt }],
  });
  if (response.stop_reason === 'refusal') throw new Error('Claude hat die Anfrage abgelehnt');
  if (response.stop_reason === 'max_tokens') throw new Error('Antwort abgeschnitten (max_tokens)');
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const daten = JSON.parse(text);
  // Foto-IDs prüfen, unbekannte durch ein passendes Ersatzfoto tauschen
  const ids = new Set(katalog.map(k => k.id));
  const ersatz = katalog.filter(k => k.hd && !kuerzlich.includes(k.id));
  const fix = id => ids.has(id) ? id : ersatz[Math.floor(Math.random() * ersatz.length)].id;
  const walk = o => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (/foto2?_id$/.test(k)) o[k] = fix(o[k]); else walk(o[k]); } };
  walk(daten);
  return { daten, usage: response.usage };
}

module.exports = { erstelleInhalt, FORMATE };
