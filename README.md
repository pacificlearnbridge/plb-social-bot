# Pacific Learn Bridge Social-Media-Bot

Dieser Bot postet jeden Tag automatisch um **12:00 und 18:00 Uhr (Wien)** auf **Instagram und Facebook**.

- **Texte** schreibt Claude (KI von Anthropic) auf Deutsch, passend zu Schülern/Gap Year, Studierenden und Familien.
- **Bilder und Reels** entstehen aus festen Marken-Vorlagen (Farben, Logo, Schrift von Pacific Learn Bridge) mit deinen echten Fotos.
- **Formate pro Woche:** 4 Reels, 3 Karussells und 7 Bildposts (Englisch-Tipp, Destination, „Wusstest du?“, Campusleben, Angebot).
- Jeden Abend um ca. 18:00 Uhr werden die Posts für den nächsten Tag erstellt und hier im Ordner `queue/` gespeichert. Du kannst sie dort ansehen.

Die Einrichtung (einmalig, ca. 30 bis 45 Minuten) steht in **[ANLEITUNG.md](ANLEITUNG.md)**.

## Im Alltag

| Was du willst | So geht's |
|---|---|
| Posts von morgen ansehen | Ordner `queue/` → Datum öffnen |
| Ein Thema oder eine Aktion einbringen | Datei `themen.md` bearbeiten, eine Zeile mit „-“ hinzufügen |
| Eigene Fotos verwenden | Fotos in `photos/eigene/` hochladen („Add file“ → „Upload files“) |
| Jeden Post vorher freigeben | In `config.json` `"freigabe_noetig": true` setzen. Dann kommt jeden Abend ein Issue mit Vorschau; Label **freigegeben** setzen = wird gepostet |
| Bot pausieren | Reiter **Actions** → „Posts veröffentlichen“ → „…“ → **Disable workflow** |
| Formate oder Uhrzeiten ändern | `config.json` (Wochenplan, Slots) |
| Einen Post sofort testen | Actions → „Posts veröffentlichen“ → **Run workflow** → z. B. `2026-12-02/1200` eintragen |

## Kosten

- GitHub: kostenlos.
- Claude (Anthropic API): ca. 3 bis 5 € pro Monat bei 2 Posts pro Tag. Günstiger: in `config.json` `"modell": "claude-sonnet-5-5"` eintragen.
- Meta (Instagram/Facebook): kostenlos.

## Gut zu wissen

- Trend-Sounds für Reels gibt es nur in der Instagram-App, nicht über die Schnittstelle. Die Reels sind deshalb mit stiller Tonspur. Du kannst in der App jederzeit einen Sound ergänzen.
- Der Bot erfindet keine Preise, Kundenstimmen oder Statistiken. Fakten stehen in `src/content.js` (FAKTEN) und können dort angepasst werden.
- Schlägt ein Post fehl, schickt GitHub dir eine E-Mail. Der Fehler steht dann auch in der Post-Datei in `queue/`.

## Technik (für Entwickler)

- `src/generate.js`: Inhalte (Claude, strukturierte JSON-Ausgabe) → Rendering (Playwright + ffmpeg) → `queue/<datum>/<slot>.json`
- `src/publish.js` + `src/meta.js`: Meta Graph API (Facebook-Seite: Fotos, Mehrfachfoto-Beitrag, Reels; Instagram: Bild, Karussell, Reels per Resumable Upload)
- `src/templates.js`: HTML-Vorlagen 1080×1350 (Feed) und 1080×1920 (Reel)
- Lokale Vorschau ohne API-Schlüssel: `PLB_DEMO=1 node src/generate.js --vorschau --format reel`
- Secrets: `ANTHROPIC_API_KEY`, `META_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID`
