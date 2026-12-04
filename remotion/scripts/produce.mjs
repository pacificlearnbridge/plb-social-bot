#!/usr/bin/env node
// Usage: node scripts/produce.mjs briefs/<brief>.json
// Validates a brief → synthesises synced audio → renders to out/review/<id>.mp4 → writes <id>.review.json.
// NEVER publishes anything. Output is always "pending-approval".
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {basename, resolve} from 'node:path';

const briefPath = process.argv[2];
if (!briefPath) { console.error('usage: produce.mjs briefs/<brief>.json'); process.exit(2); }
const brief = JSON.parse(readFileSync(briefPath, 'utf8'));
const manifest = JSON.parse(readFileSync('footage/manifest.json', 'utf8'));
const errors = [], warnings = [];
const beat = (60 / brief.bpm) * 30;

for (const s of [...brief.shots, {...brief.endCard.backdrop, durationFrames: 0}]) {
  const a = manifest.assets.find((x) => x.src === s.src);
  if (!a) errors.push(`${s.id}: ${s.src} is not in footage/manifest.json`);
  else if (!a.approved) errors.push(`${s.id}: ${s.src} is not approved (${a.provenance})`);
  if (!existsSync(`public/${s.src}`)) errors.push(`${s.id}: public/${s.src} missing`);
  if (s.durationFrames % Math.round(beat) !== 0) warnings.push(`${s.id}: ${s.durationFrames}f is not on a beat (${beat}f)`);
}
const total = brief.shots.reduce((n, s) => n + s.durationFrames, 0) + brief.endCard.durationFrames;
if (total > 30 * 90) errors.push('Reels must be ≤ 90 s');
if (errors.length) { console.error('Brief rejected:\n - ' + errors.join('\n - ')); process.exit(1); }
warnings.forEach((w) => console.warn('warn:', w));

mkdirSync('out/review', {recursive: true});
if (brief.audio) execFileSync('python3', ['scripts/synth_audio.py', briefPath, `public/${brief.audio}`], {stdio: 'inherit'});
const out = `out/review/${brief.id}.mp4`;
const propsFile = resolve(`out/review/${brief.id}.props.json`);
writeFileSync(propsFile, JSON.stringify(brief));
execFileSync('npx', ['remotion', 'render', 'src/index.ts', 'ReelCinematic', out, `--props=${propsFile}`, '--crf=16', '--pixel-format=yuv420p'], {stdio: 'inherit'});
writeFileSync(`out/review/${brief.id}.review.json`, JSON.stringify({
  id: brief.id, file: out, status: 'pending-approval', durationSec: total / 30, resolution: '1080x1920',
  assets: [...new Set(brief.shots.map((s) => s.src))], audio: brief.audio ? 'synthesised placeholder bed (original, no licence needed)' : 'none',
  copy: brief.texts.map((t) => t.text.replace(/\n/g, ' ')).concat(brief.endCard.headline.replace(/\n/g, ' ')),
  published: false,
}, null, 2));
console.log(`Rendered ${out} – awaiting human approval. Nothing was published.`);
