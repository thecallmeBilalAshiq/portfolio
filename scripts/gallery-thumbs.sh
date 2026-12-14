#!/bin/sh
# Small thumbnails for the home-page gallery strip. Run after adding photos to public/gallery:
#   npm run gallery:thumbs
# Uses macOS's built-in `sips`; on other systems the strip simply falls back to the full-size photo.
cd "$(dirname "$0")/../public/gallery" || exit 1
mkdir -p thumbs
for f in *.jpg *.jpeg *.JPG *.JPEG *.png *.PNG *.webp; do
  [ -f "$f" ] || continue
  out="thumbs/$f.jpg" # full name kept: "a.jpeg" and "A.jpg" never collide on case-insensitive disks
  [ -f "$out" ] && continue
  sips -Z 720 -s format jpeg -s formatOptions 72 "$f" --out "$out" >/dev/null && echo "thumbnail: $out"
done
# videos get a poster frame (from 1s in) when ffmpeg is installed: the gallery wall shows it as the tile preview
command -v ffmpeg >/dev/null || exit 0
for f in *.mp4 *.MP4 *.webm; do
  [ -f "$f" ] || continue
  out="thumbs/$f.jpg"
  [ -f "$out" ] && continue
  ffmpeg -v error -ss 1 -i "$f" -frames:v 1 -vf scale=720:-2 -q:v 5 "$out" && echo "poster: $out"
done
