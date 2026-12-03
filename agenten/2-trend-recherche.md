# 2. Trend-Recherche

**Verantwortung:** Findet täglich aktuelle, belegbare Formate und Ästhetiken, die zu Pacific Learn Bridge passen
(Reels-Formate, TikTok-Erzählformen, Travel-Content, Gen-Z-Humor, Schnitttechniken, Hooks, Kampagnen von
Mitbewerbern wie EF). Schaut nur, adaptiert in Ideen, kopiert nie.

**Input:** Brand-Guidelines, Trend-Berichte der letzten 7 Tage (um Wiederholung zu vermeiden). Websuche
(Anthropic Web Search Tool, max. 6 Suchen pro Tag).

**Output (JSON, `strategie/trends/<datum>.json`):** Liste von Trends mit `id`, `name`, `beschreibung`,
`adaption_fuer_plb`, `quelle_url`, `quelle_datum`, `gefunden_am`, `beleg` (wörtliche kurze Stelle),
`sicherheit` (hoch | mittel | niedrig), `lizenzhinweis` (z. B. "Sound nur in der App verfügbar").

**Akzeptanzkriterien:**
- Jeder Trend hat eine aufrufbare Quelle mit Datum. Ohne Quelle kein Eintrag.
- Nie "viral" behaupten ohne Zahl aus der Quelle. Unsicheres als `niedrig` markieren.
- Nur Trends, die ohne fremde Marken, Lieder oder Gesichter umsetzbar sind, oder klar markiert.
