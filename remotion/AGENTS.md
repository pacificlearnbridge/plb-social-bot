# Pacific Learn Bridge – video pipeline (Remotion)

Instructions for marketing agents producing Instagram Reels.

## Hard rules
1. **Never publish, post, schedule or upload** anything. Output goes to `out/review/` with status `pending-approval`; a human approves.
2. **Never buy anything** (stock footage, music, fonts, services).
3. Only use assets in `footage/manifest.json` with `"approved": true`. AI-generated footage is never approved.
4. Only claim what the website states (see `components/LanguageProvider.tsx`). No invented prices, ratings or promises.

## Produce a reel
1. Copy `briefs/cia-pool-hook.de.json`, edit shots / texts / end card (JSON only – no code changes).
2. `cd video && node scripts/produce.mjs briefs/<your-brief>.json`
3. Review `out/review/<id>.mp4` and `<id>.review.json`; hand both to the human for approval.

## Brief rules
- 1080×1920 @ 30 fps. 120 BPM → one beat = 15 frames; make every `durationFrames` a multiple of 15 so cuts land on the beat (audio is synthesised from the brief and synced to cuts).
- Hook in the first 2 s; 1 idea per shot; 1–1.5 s per shot in the montage; end card ≥ 3 s.
- Shot `enter`: `cut` (default), `punch` (scale hit), `whip` (fast pan with blur). No dissolves or wipes.
- Keep text inside the safe area (already handled by the template: 84 px sides, ≥ 400 px above the bottom for the IG UI).
- Languages: `de` (default), `en`. Copy a brief per language and translate texts.
- Real footage > photos. Prefer clips; use photos sparingly with zoom. Never use a clip's burned-in text region.

## Files
- `src/reel/ReelCinematic.tsx` template (shots, grade, grain, kinetic type, end card) – edit in Studio: `npm run studio`
- `scripts/synth_audio.py` original music bed + whooshes synced to the brief
- `briefs/` one JSON per reel · `footage/manifest.json` approved assets
