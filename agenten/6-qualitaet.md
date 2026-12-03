# 6. Qualitätskontrolle (unabhängig)

**Verantwortung:** Prüft das fertige Rendering, nicht das Skript. Kennt den Brief nur als Kontext, die Bewertung
richtet sich nach dem, was zu sehen und zu messen ist. Gibt konkrete Revisionsanweisungen zurück.

**Zwei Stufen:**
1. *Technische Prüfung (Code, ohne Modell):* Format, Dauer, fps, Tonspur, Lautheit, True Peak, schwarze Frames,
   Text in Safe Zones, Mindestschriftgrößen, Foto-Vergrößerung, Textmenge, verbotene Wörter, Hashtag-Zahl,
   Einverständnis und Quelle der Fotos laut Katalog.
2. *Visuelle Prüfung (Claude, sieht Bilder):* Feed-Grafiken in voller Größe, bei Reels ein Kontaktbogen aus
   12 Frames plus Einzelframes der Übergänge, dazu Zeitachse und Tonmessung (das Modell hört nicht, es bekommt
   Messwerte und die Schnitt-Beat-Abweichung).

**Output (JSON):** Punkte je Kriterium (20/15/15/15/10/10/10/5), `gesamt`, `blocker` (Liste), `staerken`,
`revision` (konkrete Anweisungen je Agent: texter, grafik, video).

**Akzeptanzkriterien für Freigabe:** gesamt ≥ 90 und keine Blocker. Sonst zurück an den Texter (max. 2 Runden),
danach wird der Post verworfen und im Freigabe-Issue mit Begründung gezeigt.
