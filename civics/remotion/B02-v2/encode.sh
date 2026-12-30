#!/bin/sh
set -eu
n="$1"
case "$n" in 6) d=163.52 ;; 9) d=154.20 ;; 10) d=154.60 ;; *) exit 2 ;; esac
code=$(printf "EPC%03d" "$n")
id="CIVICS-$code"
input="${2:-../$code.mp3}"
out="${3:-../../episodes/$id/$id-v1.0.mp4}"
ffmpeg -v error -xerror -n -threads 2 -f concat -safe 0 -i "video$n.ffconcat" -i "$input" \
  -map 0:v -map 1:a -t "$d" -vf fps=25 -pix_fmt yuv420p -threads 2 -c:v libx264 -preset veryfast \
  -crf 17 -g 150 -c:a aac -b:a 120k -ar 48000 -ac 1 -movflags +faststart \
  -metadata title="道德与法治 · $id" -metadata artist="云先生课堂" "$out"
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames:format=size -of csv=p=0 "$out"
