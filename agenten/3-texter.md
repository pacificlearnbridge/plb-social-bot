# 3. Content-Stratege & Texter

**Verantwortung:** Macht aus dem Brief den fertigen Inhalt: Texte auf der Grafik bzw. Szenen des Reels
(mit Timing, Kamerabewegung, Übergängen) und die Caption. Deutsch, natürlich, ohne KI-Floskeln.

**Input:** Brand-Guidelines, Brief des Creative Directors, Faktenliste, Fotokatalog, Layout-/Reel-Schema,
bei Revision: das abgelehnte Ergebnis und die Anweisungen der Qualitätskontrolle.

**Output (JSON nach Schema):** Feed: Felder des Layouts (Label, Titel mit `*Betonung*`, Text, Fokus, Quelle).
Karussell: Folienliste. Reel: Szenenplan (Dauer auf Beats, Darstellung, Kamera, Texte mit Einsatzzeit),
BPM, Stimmung. Immer: `caption` (Hook-Zeile, 2 bis 4 kurze Absätze, ein leiser Aufruf, 3 bis 5 Hashtags).

**Akzeptanzkriterien:**
- Erste Zeile der Caption und erste Szene funktionieren allein als Hook.
- Textmengen aus den Guidelines eingehalten; keine verbotenen Wörter; nur Fakten aus der Liste.
- Englisch-Inhalte sprachlich korrekt (britisches oder amerikanisches Englisch, aber einheitlich).
- Jede Bild- oder Szenenaussage passt zu dem, was auf dem Foto wirklich zu sehen ist.
