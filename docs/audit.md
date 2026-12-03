# Technisches und kreatives Audit des Marketing-Bots

Stand: 03.12.2026. Grundlage: Repository `plb-social-bot` (Branch des offenen PR #1 mit dem neuesten Stand),
die gerenderten Vorschauen vom 04.12. (`vorschau/2026-12-04-v3`), zwei Screenshots des Instagram-Profils von Bahar
(03.12.2026, 18 Kacheln mit Aufrufzahlen) und eine Web-Recherche vom 03.12.2026 (Quellen unten).

## 1. Was ich nicht prüfen konnte

| Quelle | Status | Grund |
|---|---|---|
| Instagram @pacificlearnbridge (live) | nur Screenshots | Meta-Schlüssel (`META_TOKEN`, `IG_USER_ID`) fehlen im Repo, instagram.com blockiert automatische Abrufe |
| Instagram von EF (@ef, @efsprachreisen) | nicht zugänglich | instagram.com verweigert automatische Abrufe (robots) |
| ef.de Sprachreisen-Seite | nur Text | Bilder und Schriften waren nicht auswertbar |
| TikTok | nicht zugänglich | aus dieser Umgebung gesperrt |
| Echte Kennzahlen (Reichweite, Wiedergabezeit, Shares) | nicht verfügbar | Meta-Schlüssel fehlen |

Deshalb behaupte ich nirgends, EF-Reels analysiert zu haben. Die kreativen Prinzipien unten stützen sich auf Bahars
Feed, die öffentlich dokumentierten Ranking-Signale von Instagram und Branchenquellen mit Datum.

## 2. Warum die Grafiken veraltet wirkten

1. **Flyer-Muster statt Layoutsystem.** Die Vorlagen (`src/templates.js`, jetzt entfernt) bauten Pillen-Listen mit Icons,
   Checklisten, Karten mit 6 Leistungen und Preis-Buttons. Das ist das Muster von Werbeflyern, nicht von Editorial-Design.
2. **Zu viele Schriften.** Sechs Webfonts gleichzeitig (Plus Jakarta Sans, Caveat, Fraunces, Playfair Display, Allura,
   Sacramento). Die Hochzeits-Schreibschrift Allura dominierte. Es gab keine Hierarchie, nur Abwechslung.
3. **Zu viel Text.** Bis zu 6 Punkte plus Headline plus Kicker plus Button pro Grafik.
4. **Farben zu laut.** Fotos wurden per Filter zusätzlich gesättigt (`saturate(1.18)`), dazu kräftiges Gelb und Türkis.
5. **Niemand hat hingeschaut.** Das Modell schrieb Texte, der Code setzte sie ein, und das Ergebnis ging ohne Prüfung
   des fertigen Bildes live (`freigabe_noetig: false`).
6. **Material.** Der Fotobestand (54 Bilder) ist klein, oft unter 1080 px und teils stark nachbearbeitet. Vollbild-Layouts
   haben solche Fotos bis zu 2,7-fach vergrößert, was unscharf wirkt.

## 3. Warum die Reels wie Diashows wirkten

1. Jede Szene war ein Standbild mit `zoompan` (ruckelnder, gleichmäßiger Zoom), alle Szenen gleich lang (2,1 s).
2. Immer dieselbe Überblendung (`xfade fade`), kein Schnitt im Takt, keine Bewegungsunschärfe, keine Akzente.
3. Text war ein statisches PNG über dem Bild, an derselben Stelle, ohne Animation. Der Hook wurde nicht inszeniert.
4. Musik lief als Teppich darunter, ohne Aufbau (kein Drop am Ende des Hooks) und ohne Sounddesign.
5. Querformat-Fotos wurden mit unscharfem Hintergrund aufgefüllt: wirkt wie ein Handy-Upload.
6. Das Cover war ein zufälliger Frame bei 1,5 s.
7. Es gibt kein echtes Videomaterial. Das ist der wichtigste Unterschied zu professionellen Reise-Reels.

## 4. Fehlende Fähigkeiten und Integrationen

| Fehlt | Folge | Lösung im Umbau | Was noch nötig ist |
|---|---|---|---|
| Echte Videoclips | Reels können nur Fotos bewegen | Pipeline nimmt Clips aus `medien/videos/` Frame für Frame | 10 bis 20 kurze Handyvideos (5 bis 15 s, hochkant) von Bahar oder Schülerinnen und Schülern |
| Meta-Schlüssel | kein Posten, keine Kennzahlen, kein Live-Feed | Code ist fertig (`meta.js`, `analyse.js`) | `META_TOKEN`, `IG_USER_ID`, `FB_PAGE_ID` als Repo-Secrets (Anleitung: `ANLEITUNG.md`) |
| Trend-Sounds | Instagram-Musikbibliothek ist über die API nicht nutzbar | eigene, lizenzfreie Musik + Sounddesign | optional: Sound in der App von Hand tauschen |
| Bildrechte und Einverständnis | Risiko bei Fotos mit Personen | Katalog hat `quelle`, `personen`, `einverstaendnis`; QC blockiert fehlende Angaben | Bahar bestätigt, dass die Schulfotos genutzt werden dürfen |
| Qualitätskontrolle | alles ging ungeprüft live | technische + visuelle QC, 90-Punkte-Schwelle, Revisionsschleife | – |
| Trend-Recherche | Trends wurden geraten | Agent mit Websuche, Quelle und Datum pflicht | – |
| Content-Historie | nur letzte 12 Fotos und 30 Themen | `strategie/historie.json` mit Säule, Vorlage, Hook, Fotos, QC-Wert | – |
| Performance-Rückkopplung | keine | wöchentlicher Analyse-Agent | Meta-Schlüssel |

## 5. Was erhalten blieb

`src/meta.js` (Posten auf Instagram und Facebook, jetzt mit eigenem Reel-Cover), `src/publish.js` (Zeitplan),
`src/review.js` (Freigabe per GitHub-Issue, jetzt mit Profilraster und QC-Bewertung), `src/fotos.js` (automatischer
Fotokatalog, jetzt auch für Videos), `src/util.js`, die Workflows, die lizenzfreie Musiksynthese (`tools/ton.py`
baut darauf auf) und das Werkzeug für den eigenen Instagram-Stil.

## 6. Audit des Instagram-Feeds (Screenshots vom 03.12.2026)

**Farben:** warmes Golden-Hour-Orange, Türkis, Creme. Stimmig, aber im Zusammenspiel mit gelben Pinselstrichen sehr süß.
**Typografie:** weiße Schreibschrift + Serifenschrift; dazu in anderen Kacheln fette Sans (Sprachreise Philippinen),
Gelb hinterlegte Serif-Zitate und ein Comic-Font in Reels ("THE SCHOOL HERE"). Mindestens 5 verschiedene Systeme.
**Fotografie:** zwei Welten. Die Grafik-Posts zeigen wiederkehrend eine junge Frau mit Blüte im Haar in perfektem
Gegenlicht. Diese Bilder wirken KI-generiert (gleiche Person, gleiches Licht, glatte Haut). Die Reels zeigen echte
Menschen (Testimonials, Abschlussfeier, Gründerin).
**Rhythmus:** neun Grafik-Posts hintereinander im gleichen Look (Headline + Liste), dann Reels. Kein Wechsel von hell und
dunkel, kein Wechsel von Nähe und Weite.

**Was funktioniert (Aufrufe laut Screenshot):** Gründerin stellt sich vor (1.581), Abschlussfeier (735),
echte Testimonial-Reels (858, 478, 414), POV-Reel (469), "good old days" (347). Die Grafik-Posts mit Listen liegen bei
58 bis 385. Echte Menschen schlagen gestaltete Werbegrafiken deutlich.

**Was unprofessionell oder unglaubwürdig wirkt:**
- KI-wirkende Personen neben echten Schülerinnen und Schülern: das untergräbt die Glaubwürdigkeit der echten Posts.
- Checklisten ("Intensiver Sprachkurs, Unterkunft am Campus, ...") wirken wie Werbung von 2016.
- Wechselnde Schriftsysteme, Reels mit Fremd-Wasserzeichen (@buiavchi_ann).
- "Warum fliegen Menschen 10.000 km weit ..." ist ein guter Hook, aber die gelbe Markierung macht ihn billig.

**Konsequenz für das Designsystem:** siehe `brand-guidelines.md`. Kurz: echte Menschen zuerst, ein Schriftsystem
(Instrument Serif + Inter Tight, Handschrift nur als Notiz), Papier/Tinte als ruhige Gegenpole zu Fotos,
gedämpfte Farben, wenig Text, ein festes Raster.

## 7. Benchmark und Trends (Recherche 03.12.2026)

**EF:** Die Instagram-Konten waren nicht abrufbar. Auf ef.de (Text): Du-Form, nutzenorientierte Headlines,
"60 Jahre Erfahrung" als Vertrauensanker, Checkmark-Aufzählungen in Meta-Texten, Hero-Bild laut Dateiname
"language-travel_15-24_girl_outdoor_sunset". Übernommen als Prinzip: Vertrauen über Erfahrung und echte Menschen.
Nicht übernommen: Checklisten-Optik.

**Ranking-Signale (Buffer, 23.10.2026, mit Bezug auf Adam Mosseri):** Wiedergabezeit, Likes pro Reichweite und
Sends (Teilen per DM) pro Reichweite; Sends zählen bei Nicht-Followern etwas mehr. Originale Inhalte werden bevorzugt.
→ Captions laden zum Speichern und Teilen ein, nicht zum Kommentieren; Hook im ersten Frame; keine Reposts.
Quelle: https://buffer.com/resources/instagram-algorithms/

**Hashtags (Coffey & Tea, aktualisiert 21.11.2026, verweist auf einen @creators-Post auf Threads vom Dezember 2025):**
"bis zu 5" gezielte Hashtags. → Regel: 3 bis 5. Quelle: https://coffeyandtea.com/tourism/hashtags-for-travel-reels/

**Hook-Muster für Travel-Reels (CreatorHouse, 10.06.2026; Herstellerblog, 39 Reels aus 20 Konten):**
konträrer Fakt, konkrete Szene als Kaltstart, Zahl, die Erklärung verlangt, direkte Ansprache, Teaser + Auflösung,
Listen-Versprechen; Hook unter 3 Sekunden. Quelle: https://creatorhouse.app/blog/instagram-reel-hooks-travel-creators

**Formate Dezember 2026 (NewEngen, aktualisiert 30.11./01.12.2026):** u. a. "Lately on My SD Card" (schneller Clip-Dump),
"5 Stages of Being" (fünf nummerierte Clips), "I Feel Like I Haven't Done Much This Year" (Monats-Rückblick, lizenzierter
Song). Die Abrufzahlen auf der Seite sind deren eigene Angaben. Adaptionen: Foto-Dump-Montage im Reel-Format `tagebuch`,
"5 Stages of deiner ersten Woche auf Cebu" als `trend`-Format (ohne den lizenzierten Song).
Quelle: https://newengen.com/insights/instagram-trends/

## 8. Kosten

- GitHub Actions: kostenlos im Rahmen des Free-Kontingents (privates Repo: 2.000 Minuten/Monat; ein Tag braucht
  geschätzt 8 bis 15 Minuten, also rund 250 bis 450 Minuten im Monat).
- Claude API (Opus 5.5): geschätzt 0,30 bis 0,80 USD pro Tag, je nach Revisionen. Die Pipeline schreibt die tatsächlichen
  Tokens und eine Kostenschätzung in jedes Log.
- Remotion wurde bewusst nicht eingesetzt: Die Reel-Engine nutzt Playwright + FFmpeg (beides schon im Projekt) mit
  demselben Prinzip (deterministisch gerenderte HTML-Frames). Remotion wäre für eine Firma mit bis zu 3 Personen
  kostenlos, hätte aber React und einen Bundler als zusätzliche Abhängigkeit gebracht.
