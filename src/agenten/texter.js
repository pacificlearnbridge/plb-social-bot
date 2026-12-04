// Agent 3: Content-Stratege & Texter. Schreibt Inhalte und Szenenpläne nach Schema; bei Revision mit den
// Anweisungen der Qualitätskontrolle.
const { frage, s, n, obj, arr, en } = require('./ki');
const { FAKTEN } = require('./fakten');

const FOKUS = { fokus_x: n('Bildfokus horizontal 0..1 (wo das Wichtige ist)'), fokus_y: n('Bildfokus vertikal 0..1') };
const CAPTION = { caption: s('Caption: Hook-Zeile, 2 bis 4 kurze Absätze, höchstens ein "Link in Bio", am Ende 3 bis 5 Hashtags'), hook: s('der Hook in einem Satz (für die Historie)') };

const SCHEMAS = {
  bild: obj({ layout: en(['titelbild', 'rahmen', 'statement'], 'Layout'), label: s('Versalien-Label, max. 4 Wörter, z. B. "Cebu · 18:04"'),
    titel: s('Headline, max. 10 Wörter, genau eine *Betonung*'), text: s('optional 1 Satz, max. 16 Wörter, sonst leer'),
    notiz: s('nur Layout rahmen: Handschrift-Notiz, 1 bis 3 Wörter, sonst leer'), quelle: s('Bildquelle laut Katalog, z. B. "Foto: Partnerschule CIA", sonst leer'),
    ton: en(['hell', 'dunkel'], 'nur statement'), foto_id: s('Foto-ID'), ...FOKUS, ...CAPTION }),
  karussell: obj({ folien: arr(obj({
      layout: en(['statement', 'titelbild', 'rahmen', 'lektion', 'schluss'], 'Layout der Folie'),
      label: s('Label oder leer'), titel: s('Headline mit einer *Betonung*, leer bei lektion'), text: s('1 Satz oder leer'),
      falsch: s('nur lektion: typischer Fehler auf Englisch'), richtig: s('nur lektion: natürliche Version, eine *Betonung*'), warum: s('nur lektion: Erklärung, max. 24 Wörter'),
      notiz: s('nur rahmen, sonst leer'), quelle: s('Bildquelle oder leer'), ton: en(['hell', 'dunkel'], 'nur statement'),
      foto_id: s('Foto-ID oder leer (lektion braucht keins)'), ...FOKUS }), '5 bis 8 Folien: Titel, Inhalt, schluss als letzte'), ...CAPTION }),
  reel: obj({ bpm: n('Tempo 90 bis 110'), stimmung: en(['warm', 'sonnig', 'leicht', 'energie'], 'Musik'),
    szenen: arr(obj({
      beats: n('Dauer in Beats: 1 (sehr kurz), 2, 3, 4 oder bis 6 bei Lektionen'),
      darstellung: en(['vollbild', 'breit', 'rahmen', 'unscharf', 'ende'], 'vollbild nur bei Fotos/Videos mit mindestens 1100 px Höhe; breit = Querformat-Foto als Kinoband, Text darüber (gut für Hooks); rahmen = Foto als Karte; unscharf = Hintergrund für Text; ende = Abschlusskarte (letzte Szene)'),
      foto_id: s('Foto- oder Clip-ID, leer bei ende. Echte Clips (typ video) zuerst, Fotos nur ergänzend'), ...FOKUS,
      von_s: n('nur Clips: Startpunkt im Clip in Sekunden (0 = Anfang); Clip muss ab dort lang genug für die Szene sein'),
      tempo: n('nur Clips: 1 = normal, 0.5 bis 0.8 = Zeitlupe für ruhige Momente (Drohne, Wasser), sonst 1'),
      kamera: en(['push-in', 'pull-out', 'pan-links', 'pan-rechts', 'drift'], 'Kamerabewegung'),
      rein: en(['schnitt', 'whip', 'zoom', 'blitz'], 'Übergang in diese Szene (blitz höchstens einmal)'),
      texte: arr(obj({ art: en(['label', 'zeit', 'hook', 'gross', 'zeile', 'falsch', 'richtig', 'notiz', 'abschluss'], 'Textart'),
        text: s('Text, max. 12 Wörter; hook/gross/richtig/abschluss mit einer *Betonung*'), ab_beats: n('Einsatz in Beats ab Szenenbeginn (0, 0.5, 1 ...); Hook in Szene 1 immer 0') }), '0 bis 4 Texte'),
    }), '6 bis 12 Szenen, 12 bis 30 Sekunden gesamt; erste Szene = Hook; letzte Szene darstellung ende'), ...CAPTION }),
};

async function schreibe({ brief, katalog, revision }) {
  const material = katalog.filter(k => brief.material.some(m => m.id === k.id));
  const schema = SCHEMAS[brief.format];
  const prompt = `Brief des Creative Directors:\n${JSON.stringify(brief, null, 1)}

Faktenliste (nur das darf behauptet werden):${FAKTEN}

Vorgeschlagenes Material: ${JSON.stringify(material)}
Weiteres Material (nur wenn nötig): ${JSON.stringify(katalog.filter(k => !material.includes(k)).map(({ id, beschreibung, groesse }) => ({ id, beschreibung, groesse })))}
${brief.format === 'reel' ? `Reel-Format "${brief.vorlage}": ${REEL_HINWEISE[brief.vorlage] || ''}` : ''}
${revision ? `\nREVISION. Die Qualitätskontrolle hat diese Version abgelehnt:\n${JSON.stringify(revision.vorher)}\nBewertung: ${revision.gesamt}/100. Blocker: ${JSON.stringify(revision.blocker)}\nAnweisungen: ${JSON.stringify(revision.anweisungen)}\nSetze alle Anweisungen um.` : ''}
Erstelle jetzt den Inhalt als JSON.`;
  const { json } = await frage('texter', prompt, { schema, effort: 'high' });
  return json;
}

const REEL_HINWEISE = {
  tagebuch: 'Ein Tag in Zeitstempeln (Textart zeit), Szenen 2 bis 3 Beats, am Wochenende eine Montage aus 3 bis 4 Szenen à 1 Beat (darstellung rahmen).',
  kino: 'Wenige, ruhige Szenen à 2 bis 4 Beats aus echten Clips (Drohne, Gimbal, Fenster), fast ohne Text: Hook, ein Satz (gross) in der Mitte, Ende. Bewegung im ersten Frame.',
  lektion: 'Hook, dann 3 Lektionen à 6 Beats (darstellung unscharf): label "01 / 03", falsch (ab 0), richtig (ab 2), zeile mit Erklärung (ab 3.5).',
  pov: 'Hook beginnt mit "POV:", danach 4 bis 6 schnelle Szenen à 2 Beats mit je einer kurzen Zeile.',
  trend: 'Struktur des Trends aus dem Brief übernehmen, aber mit eigenem Material und eigener Sprache. Nummerierte Stufen als Textart zeit ("Stage 1").',
  geschichte: 'Emotionale Geschichte in Du-Form (nie als erfundenes Zitat eines echten Schülers): Anfang (Unsicherheit), Wendepunkt, Ende (Ankommen). Echte Menschen-Fotos als rahmen, Clips dazwischen, 3 bis 4 Beats pro Szene, ruhige Musik.',
  humor: 'Erwartung vs. Realität: Erwartung auf unscharf mit durchgestrichenem Text (falsch), auf dem Drop (rein blitz) echte Clips im Takt à 2 Beats mit kurzen Zeilen. Ende mit Aufforderung zum Teilen.',
};

module.exports = { schreibe, SCHEMAS };
