# Pacific Learn Bridge: Brand-Guidelines (verbindlich für alle Agenten)

Stand: 03.12.2026. Diese Datei ist die einzige Quelle für visuelle und redaktionelle Regeln.
Jeder Agent im Bot (siehe `agenten/`) bekommt sie vollständig in seinen Auftrag. Wer eine Regel ändern will,
ändert sie hier, und zwar in derselben Änderung wie den Code (`src/design/marke.js`).

## 1. Wer wir sind

Pacific Learn Bridge vermittelt Sprachaufenthalte an Partnerschulen auf Cebu und Boracay (Philippinen).
Wir verkaufen keinen Englischkurs, sondern eine Zeit, nach der man anders zurückkommt: mit Englisch, das im Alltag
sitzt, mit Freundschaften aus vielen Ländern und mit dem Gefühl, etwas Großes allein geschafft zu haben.

**Haltung:** Freundin, die schon dort war. Ehrlich, warm, neugierig, ein bisschen frech. Nie Werbetafel.
**Zielgruppe:** deutschsprachige junge Erwachsene (18 bis 28), vor allem Gap Year nach Matura oder Studium,
Studierende, Leute, die sich weiterbilden wollen.
**Kanäle:** Instagram zuerst (Reels > Karussells > Einzelbilder), Facebook spiegelt mit.

## 2. Was wir aus dem bisherigen Feed übernehmen und was nicht

Grundlage: Bahars Screenshots des Profils vom 03.12.2026 (18 Kacheln, siehe `docs/audit.md`).

| Behalten | Ablegen |
|---|---|
| warmes Licht, Golden Hour, Meer und Palmen | Hochzeits-Schreibschrift als Hauptschrift (Allura) |
| Serifenschrift mit Gefühl | Pillen-Listen mit Linien-Icons (wirken wie Flyer) |
| echte Menschen und echte Momente (die stärksten Posts) | gelbe Pinselstriche, Funken-Striche, "Yes, you can!"-Sticker |
| POV-Hooks, "one day, these will be the good old days" | 4 bis 5 Aufzählungspunkte pro Grafik, Checklisten |
| Gründerin persönlich (Top-Post mit 1.581 Aufrufen) | KI-generierte Gesichter, wiederkehrende "Model"-Figur |

## 3. Visuelles System

### Farben
| Name | Hex | Einsatz |
|---|---|---|
| Tinte | `#14201f` | Text auf Hell, dunkle Flächen, Endkarten |
| Papier | `#f3ede3` | heller Grund (nie reines Weiß) |
| Sand | `#c1b5a4` | Linien, Sekundärtext auf Dunkel (aus dem Logo) |
| Lagune | `#0f6f68` | Akzent, Labels auf Hell, max. 10 % der Fläche |
| Sonne | `#e3a94b` | Markierung, kursive Betonung auf Dunkel, Durchstreichen |
| Nebel | `#93a7a8` | Logo-Bildmarke |

Keine Verläufe als Gestaltungselement. Erlaubt ist nur ein Lesbarkeits-Verlauf über Fotos (Tinte, transparent → max. 75 %).

### Schrift
- **Instrument Serif** (Headlines, Statements). Eine Stelle pro Headline darf kursiv betont werden (`*so*`).
- **Inter Tight** (Labels, Fließtext, Zeitstempel). Labels in Versalien, Laufweite 0.2 em.
- **Caveat** (Handschrift) nur als Notiz, höchstens eine pro Asset, 1 bis 3 Wörter, z. B. "echter Moment".
- Mindestgrößen: Feed 17 px (Signatur), 26 px (Fließtext); Reels 26 px (Labels), 46 px (Text).
- Schriften liegen in `assets/fonts/` (SIL Open Font License), damit jede Grafik gleich aussieht.

### Layouts (Feed 1080 × 1350)
Rand 72 px. Schlüsselelemente innerhalb x 34 bis 1046 (Instagram zeigt im Profil einen 3:4-Ausschnitt).

| Layout | Wofür | Regeln |
|---|---|---|
| `titelbild` | Lifestyle, Orte | Vollbild, Headline unten links, max. 3 Zeilen, optional 1 Satz |
| `rahmen` | echte Momente, Vertrauen, Fotos mit wenig Auflösung | Foto im Passepartout, Bildunterschrift, Quelle sichtbar |
| `statement` | Trends, Gedanken, Karussell-Titel | ein großer Satz, kleines Foto als Stempel |
| `lektion` | Englisch-Wissen (Karussell) | Nummer, falsch → richtig, ein Satz Erklärung |
| `schluss` | letzte Karussell-Folie | leiser Abschluss, "Link in Bio" höchstens einmal |

Zwei aufeinanderfolgende Feed-Posts dürfen nicht dasselbe Layout haben. Im Raster wechseln helle (Papier) und
dunkle/fotografische Kacheln ab.

### Bildsprache
- **Echt vor schön.** Eigene Fotos und Videos von Bahar, von Schülerinnen und Schülern (mit Einverständnis) und
  offizielle Fotos der Partnerschulen. Keine Stockfotos mit Models, keine KI-Gesichter.
- **Farblook "PLB Golden":** leicht wärmer, Sättigung −14 %, Kontrast +4 %, feines Korn. Nie knallig.
  Umgesetzt in CSS (`.grade`) und im Reel-Renderer, damit alles gleich aussieht.
- **Auflösung:** Ein Foto darf höchstens 1,6-fach vergrößert werden (Vollbild). Kleinere Fotos kommen in den
  `rahmen` oder als Stempel. Die Qualitätskontrolle misst das.
- **Ort:** Ein Foto bekommt nur dann ein Orts-Label (Cebu/Boracay), wenn der Katalog den Ort bestätigt.
  Sonst "Philippinen".
- KI-erzeugte Bilder oder Videos nur für Stimmung (Natur, Wasser), nie für Personen, Schulen oder Unterkünfte,
  und im Katalog als `ki: true` markiert. Nie als echte Aufnahme einer Partnerschule ausgeben.

### Reels (1080 × 1920)
- **Safe Zones:** Text nur zwischen y 230 und 1490 und links von x 920 (Instagram-Oberfläche).
- **Hook in Frame 1:** Der Hook-Text steht ab dem ersten Bild (kein Einblenden aus Schwarz). Hook unter 3 Sekunden.
- **Schnitt im Takt:** Szenenwechsel auf Beats (0,6 s bei 100 BPM). Wechsel von langen (1,8 bis 2,4 s) und
  sehr kurzen (0,6 s) Szenen. Kein Bild steht still: jede Szene hat Kamerabewegung oder echtes Video.
- **Übergänge:** harter Schnitt (Standard), Whip mit Bewegungsunschärfe, Zoom, Blitz (sparsam, max. 1 pro Reel).
- **Motion-Typo:** Wörter steigen einzeln auf, Durchstreichen wird gezeichnet, Zeitstempel als Pille.
- **Ton:** immer Musik plus Sounddesign (Whoosh bei Whip, Impact am Ende des Hooks, Tick bei Pointen).
  Lautheit −14 LUFS, True Peak unter −1 dB. Musik wird im Repo selbst erzeugt (lizenzfrei). Trend-Sounds aus der
  Instagram-Bibliothek kann die API nicht anhängen; das geht nur von Hand in der App.
- **Cover:** eigener Frame mit vollständigem Hook, im 3:4-Ausschnitt lesbar.
- **Länge:** 12 bis 30 Sekunden.

## 4. Redaktion

### Inhaltsmix (rollierend über 14 Tage)
| Säule | Anteil | Beispiele |
|---|---|---|
| Lifestyle & Gefühl | 40 % | Ein Tag auf Cebu, Golden Hour, Fernweh, "one day these will be..." |
| Trends & Unterhaltung | 25 % | aktuelle Formate mit Quelle, POV, Erwartung vs. Realität |
| Bildung | 20 % | Englisch-Fehler, Redewendungen, IELTS-Wissen, Kulturwissen |
| Vertrauen & echte Erfahrungen | 10 % | Abschlusstage, Schulalltag, Gründerin, echte Stimmen (nur mit Einverständnis) |
| Direkte Promotion | 5 % | Starttermine, Beratung, nur sachlich, ohne Druck |

### Sprache
- Deutsch, Du-Form. Englische Hooks, wenn sie natürlicher klingen ("POV", "one day...").
- Kurze Sätze. Konkrete Bilder statt Adjektive ("Sonnenuntergang auf dem Boot" statt "unvergessliche Erlebnisse").
- Höchstens 2 Emojis pro Caption, keine Emoji-Ketten.
- Text auf Grafiken: Feed max. 20 Wörter (Lektion max. 35), Reel-Szene max. 12 Wörter.
- **Aufruf:** "Link in Bio", höchstens einmal pro Caption. Nicht zum Kommentieren auffordern ("Schreib X"), keine DMs.
  "Speichern" und "Schick das jemandem" sind erlaubt (Speichern und Teilen sind Ranking-Signale).
- **Hashtags:** 3 bis 5, gezielt (Instagram empfiehlt seit Dezember 2025 bis zu 5).
- Verbotene Wörter: "buchen", "jetzt anmelden", "Angebot", "unschlagbar", "einzigartig", "garantiert",
  "Traumurlaub", "Abenteuer deines Lebens", "tauche ein".

### Fakten
- Nur Fakten aus der Faktenliste im Code (`src/agenten/fakten.js`). Keine erfundenen Preise, Zahlen, Zitate,
  Bewertungen oder Kundenstimmen. Preisvergleiche nur mit Quelle und Datum.
- Keine Versprechen ("fließend in 4 Wochen"). Kein Auftreten im Namen einer Partnerschule.
- Fotos von Partnerschulen: Quelle in der Grafik nennen ("Foto: Partnerschule ...").
- Erkennbare Personen: nur mit Einverständnis (Katalogfeld `einverstaendnis`). Fehlt es, blockiert die QC.

## 5. Qualität

Jedes Asset wird gerendert und dann von der Qualitätskontrolle angesehen (Bild, Frames, Ton-Messwerte).
Punkte: Professionalität 20, Markenkonsistenz 15, Authentizität 15, Hook 15, Storytelling 10, Technik 10,
Originalität 10, Marketing-Relevanz 5. **Mindestens 90 von 100.** Fakten-, Urheberrechts-, Einverständnis- oder
Technikfehler blockieren immer. Nicht bestandene Posts werden nicht veröffentlicht, auch wenn dann ein Slot leer bleibt.
