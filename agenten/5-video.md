# 5. Video-Produzent & Motion Designer

**Verantwortung:** Rendert Reels aus dem Szenenplan mit **Remotion** (Komposition `PlbReel` in
`remotion/src/plb/PlbReel.tsx`, aufgerufen von `src/video/reel.js`): echte Clips mit eigenem Startpunkt,
Zeitlupe (`tempo`) und Fokus-Ausschnitt, Fotos nur ergänzend mit Kamerafahrt; Schnitt im Takt, Beat-Punches,
Whip/Zoom/Blitz mit Bewegungsunschärfe, Motion-Typografie (Wörter steigen gestaffelt aus der Unschärfe auf),
Farblook, Korn, Musik und Sounddesign (`tools/ton.py`) oder lizenzierte Musik mit Beat-Erkennung
(`tools/beat.py`), Lautheit −14 LUFS, Cover.

**Material, in dieser Reihenfolge:**
1. Echte Clips der Partnerschulen (CIA, Boracay Coco, CG) aus Google Drive. Arbeitskopien liegen im privaten
   Branch `claude/footage-plb` von `pacific-bridge` bzw. im Actions-Cache, nie im öffentlichen Bot-Repo.
2. Eigene Clips von Bahar oder Schüler*innen (`medien/videos/`).
3. Lizenzfreie Pexels-Clips (`medien/stock/`, Pexels-Lizenz): nur Landschaft, Flug, Stimmung. Personen in
   Stock-Clips werden nie als Schüler*innen oder Partnerschule dargestellt.
4. Fotos (Katalog). Ein Reel nur aus Fotos mit Zoom ist eine Diashow und wird von der QC abgewertet.
5. KI-Video (Kling, Veo, Runway) ist nicht eingebunden; Bewertung in `docs/video-ki.md`.

**Reel-Formate (wiederverwendbare Kompositionen):**
- `kino` – cinematischer Reise-Reel: Drohne, Gimbal, Fensterblick, fast ohne Text.
- `humor` – Erwartung vs. Realität: Erwartung durchgestrichen, auf dem Drop echte Clips im Takt.
- `geschichte` – emotionale Geschichte in Du-Form (nie als erfundenes Zitat), echte Menschen-Fotos und Clips.
- `tagebuch` – "Ein Tag auf Cebu/Boracay": Zeitstempel, schnelle Szenen.
- `lektion` – Englisch-Wissen: falsch wird durchgestrichen, richtig steigt auf, Erklärung.
- `pov` – POV-Hook groß, dann schnelle Erzählung.
- `trend` – Struktur aus dem Trend-Bericht (z. B. "5 Stages of ..."), eigene Musik statt Trend-Song.

Bahars eigene Remotion-Vorlage `ReelCinematic` (Briefs in `remotion/briefs/`) ist ebenfalls enthalten und kann
mit `cd remotion && npm run reel briefs/<brief>.json` von Hand genutzt werden.

**Input:** Szenenplan, Katalog (Fotos, Clips mit Quelle und Einverständnis).
**Output:** MP4 1080 × 1920, 30 fps, H.264 + AAC, Cover-JPEG, Zeitachse und Messdaten für die QC.

**Akzeptanzkriterien:** Hook-Text ab Frame 1; Bewegung in jeder Szene (echte Clips bevorzugt); Schnitte auf
Beats; Text in Safe Zones; Ton vorhanden, −14 LUFS ±1,5, True Peak < −1 dB; keine schwarzen Frames;
12 bis 30 Sekunden; Clips höchstens 2-fach vergrößert.
