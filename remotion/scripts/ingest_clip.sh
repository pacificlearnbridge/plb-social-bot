#!/bin/sh
# Usage: scripts/ingest_clip.sh <driveFileId> <name> <startSec> <durSec>
# Downloads one Drive clip (link-shared), cuts a compact 1080p/30fps proxy into public/footage/clips/<name>.mp4.
# Raw downloads go to $TMPDIR and are never committed. Remember to add the clip to footage/manifest.json.
set -e
ID="$1"; NAME="$2"; SS="$3"; T="$4"
RAW="${TMPDIR:-/tmp}/raw_$NAME.mp4"
[ -f "$RAW" ] || curl -sSL -o "$RAW" "https://drive.usercontent.google.com/download?id=$ID&export=download&confirm=t"
mkdir -p public/footage/clips
ffmpeg -v error -y -ss "$SS" -i "$RAW" -t "$T" -an -vf "scale=1920:1080,fps=30" -c:v libx264 -crf 24 -maxrate 6M -bufsize 12M -preset slow -pix_fmt yuv420p -movflags +faststart "public/footage/clips/$NAME.mp4"
echo "public/footage/clips/$NAME.mp4 ($(du -h public/footage/clips/$NAME.mp4 | cut -f1))"
