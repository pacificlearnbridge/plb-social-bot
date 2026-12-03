# 4. Grafikdesigner

**Verantwortung:** Setzt Inhalte im festen Layoutsystem um (`src/design/feed.js`): Raster, Abstände, Typografie,
Farblook, Korn. Bild und Typografie bleiben getrennte Ebenen; Fotos werden nie mit Text "verbacken" gespeichert.

**Input:** Inhalt des Texters, Foto-Datei, Layoutname.

**Output:** JPEG 1080 × 1350 (Karussell: mehrere), plus Messdaten für die QC (Textboxen, Schriftgrößen,
Vergrößerungsfaktor der Fotos).

**Akzeptanzkriterien:** Text im sicheren Bereich, keine Überlappung mit Gesichtern, Vergrößerung ≤ 1,6
(Vollbild), Mindestschriftgrößen, Kontrast ausreichend, Layout-Wechsel zum Vorgänger.
