#!/usr/bin/env bash
# Lädt Clips aus medien/drive/wunschliste.json (per Link freigegebene Drive-Dateien),
# schneidet Proxys (kurze Seite 1080, 30 fps, ohne Ton, max. 20 s) nach $OUT/clips und
# Kontaktbögen (6 Frames) nach $OUT/blick. Rohdateien werden danach gelöscht.
set -uo pipefail
OUT="${OUT:-drive-material}"; mkdir -p "$OUT/clips" "$OUT/blick"; RAW="$(mktemp -d)"
node -e 'for (const c of require("./medien/drive/wunschliste.json").clips) console.log([c.id,c.name,c.start||0,c.dauer||20].join(" "))' |
while read -r ID NAME SS T; do
  [ -f "$OUT/clips/$NAME.mp4" ] && continue
  if ! curl -sSL --fail -o "$RAW/$NAME" "https://drive.usercontent.google.com/download?id=$ID&export=download&confirm=t"; then echo "FEHLER Download $NAME"; continue; fi
  if ! ffprobe -v error "$RAW/$NAME" >/dev/null 2>&1; then echo "FEHLER kein Video: $NAME ($(head -c 200 "$RAW/$NAME" | tr -dc '[:print:]'))"; rm -f "$RAW/$NAME"; continue; fi
  INFO=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate:stream_side_data=rotation:format=duration -of compact=p=0:nk=1 "$RAW/$NAME" | tr '\n' ' ')
  ffmpeg -v error -y -ss "$SS" -i "$RAW/$NAME" -t "$T" -an \
    -vf "scale='if(lt(iw,ih),1080,-2)':'if(lt(iw,ih),-2,1080)',fps=30,format=yuv420p" \
    -c:v libx264 -crf 21 -preset medium -movflags +faststart "$OUT/clips/$NAME.mp4" || { echo "FEHLER Schnitt $NAME"; continue; }
  D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT/clips/$NAME.mp4")
  ffmpeg -v error -y -i "$OUT/clips/$NAME.mp4" -vf "fps=6/$D,scale=320:-2,tile=6x1" -frames:v 1 "$OUT/blick/$NAME.jpg" || true
  echo "OK $NAME  roh: $INFO  proxy: $(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$OUT/clips/$NAME.mp4") ${D}s"
  rm -f "$RAW/$NAME"
done | tee "$OUT/bericht.txt"
