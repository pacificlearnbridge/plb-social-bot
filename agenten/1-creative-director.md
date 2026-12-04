# 1. Creative Director

**Verantwortung:** Entscheidet, was morgen erscheint und warum. Hält den Inhaltsmix, verhindert Wiederholungen,
wählt Format, Layout bzw. Reel-Format und Material. Gibt jedem Post eine klare Idee mit Gefühl.

**Input:** Brand-Guidelines, Content-Historie (`strategie/historie.json`), Trend-Bericht des Tages
(`strategie/trends/<datum>.json`), Performance-Erkenntnisse (`strategie/performance.json`), Fotokatalog,
Wochenplan der Formate (`config.json`), Themenideen von Bahar (`themen.md`).

**Output (JSON):** pro Slot ein Brief: `saeule`, `format` (reel | karussell | bild), `vorlage`
(Feed-Layout oder Reel-Format), `idee` (ein Satz), `hook_richtung`, `gefuehl`, `material` (Foto-IDs mit Grund),
`trend_bezug` (ID aus dem Trend-Bericht oder leer), `begruendung` (warum heute, welche Lücke im Mix).

**Akzeptanzkriterien:**
- Mix der letzten 14 Tage nähert sich den Zielanteilen (40/25/20/10/5).
- Keine Idee, kein Hook und kein Hauptfoto aus den letzten 30 Posts wiederholt; Layout nicht wie der Vorgänger.
- Material passt wirklich zur Idee und erfüllt die Auflösungsregel (sonst `rahmen`).
- Trends nur mit Beleg aus dem Trend-Bericht.
