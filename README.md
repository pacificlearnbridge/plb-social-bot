# Pacific Learn Bridge: Content-Agentur im Bot

Sieben spezialisierte Agenten planen, gestalten, prüfen und veröffentlichen jeden Tag zwei Posts für
Instagram und Facebook (**12:00 und 18:00 Uhr Wien**). Nichts geht online, was nicht von der Qualitätskontrolle
mit mindestens 90/100 bewertet **und** von Bahar freigegeben wurde.

- **Regeln für alles:** [brand-guidelines.md](brand-guidelines.md)
- **Die Agenten:** [agenten/](agenten/README.md)
- **Warum der Umbau:** [docs/audit.md](docs/audit.md)
- **Einrichtung:** [ANLEITUNG.md](ANLEITUNG.md)

## Im Alltag (so wenig Aufwand wie möglich)

| Was du willst | So geht's |
|---|---|
| Posts von morgen freigeben | Jeden Abend kommt ein GitHub-Issue mit Profilraster-Vorschau. Passt? Label **freigegeben** setzen. Nicht posten? Issue schließen. |
| Bessere Reels | Kurze Handyvideos (hochkant, 5 bis 15 s) in `medien/videos/` hochladen. Der Bot beschreibt und nutzt sie selbst. |
| Eigene Fotos | in `photos/eigene/` hochladen |
| Ein Thema einbringen | `themen.md` bearbeiten, eine Zeile mit „-“ |
| Eine Anfrage über Instagram notieren | `strategie/anfragen.md`, eine Zeile (für die Auswertung) |
| Bot pausieren | Actions → „Posts veröffentlichen“ → „…“ → Disable workflow |

## Tagesablauf

Trend-Recherche → Creative Director (Brief) → Texter (Inhalt, Szenenplan) → Grafik/Video (Rendering) →
Qualitätskontrolle (sieht das fertige Bild, max. 2 Revisionen) → Profilraster-Vorschau → Freigabe → Veröffentlichung →
wöchentliche Auswertung.

## Technik

| Teil | Datei |
|---|---|
| Ablauf | `src/pipeline.js` |
| Agenten mit Modell | `src/agenten/` (Creative Director, Trends, Texter, Qualität, Analyse; `ki.js` lädt Guidelines + Rolle) |
| Feed-Layouts 1080×1350 | `src/design/feed.js`, Tokens in `src/design/marke.js`, Schriften in `assets/fonts/` |
| Reels 1080×1920 | Remotion: `remotion/src/plb/PlbReel.tsx` (Kamera, Übergänge, Motion-Typo), aufgerufen von `src/video/reel.js`; `tools/ton.py` (Musik + Sounddesign), `tools/beat.py` (Beat-Erkennung für lizenzierte Musik) |
| Videomaterial | Schulclips aus Google Drive (`tools/drive_holen.sh`, Liste als Secret `DRIVE_CLIPS`), Pexels (`tools/material_holen.js`); nie im Repo, nur im Actions-Cache |
| Referenzen | `strategie/referenzen.json` (Reels mit Link, Datum, Quelle) |
| Veröffentlichen | `src/publish.js`, `src/meta.js` |
| Testlauf ohne API | `npm run testlauf` → `vorschau/testlauf/` (Inhalte aus `test/testlauf.json`) |

Secrets: `ANTHROPIC_API_KEY` (Erstellen), `META_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID` (Posten und Kennzahlen).
Lokal rendern: `(cd remotion && npm ci)`, dann `CHROMIUM_PATH=/pfad/zu/chrome npm run testlauf` (braucht ffmpeg und python3 mit numpy).
Optionale Secrets: `DRIVE_CLIPS` (Liste der Drive-Clips), `PEXELS_API_KEY`.
