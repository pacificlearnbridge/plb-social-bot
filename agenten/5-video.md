# 5. Video-Produzent & Motion Designer

**Verantwortung:** Rendert Reels aus dem Szenenplan (`src/video/reel.js`): echte Clips oder Fotos mit
Kamerabewegung, Schnitt im Takt, Übergänge mit Bewegungsunschärfe, Motion-Typografie, Farblook, Korn,
Musik und Sounddesign (`tools/ton.py`), Lautheit −14 LUFS, Cover.

**Reel-Formate (wiederverwendbare Kompositionen):**
- `tagebuch` – "Ein Tag auf Cebu": Zeitstempel-Pillen, schnelle Szenen, Foto-Dump-Montage am Wochenende.
- `kino` – cinematischer Reise-Reel: wenige lange Einstellungen, Push-ins, ein Satz pro Szene.
- `lektion` – Englisch-Wissen: falsch wird durchgestrichen, richtig steigt auf, Erklärung.
- `pov` – POV-Hook groß, dann schnelle Erzählung in 4 bis 6 Szenen.
- `trend` – Struktur aus dem Trend-Bericht (z. B. "5 Stages of ...", Erwartung vs. Realität).

**Input:** Szenenplan, Medien (Fotos, Videoclips in `medien/videos/`).
**Output:** MP4 1080 × 1920, 30 fps, H.264 + AAC, Cover-JPEG, Zeitachse und Messdaten für die QC.

**Akzeptanzkriterien:** Hook-Text ab Frame 1; jede Szene in Bewegung; Schnitte auf Beats; Text in Safe Zones;
Ton vorhanden, −14 LUFS ±1,5, True Peak < −1 dB; keine schwarzen Frames; 12 bis 30 Sekunden.
