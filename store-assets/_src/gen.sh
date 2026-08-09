#!/usr/bin/env bash
set -e
BASE="/Users/vinrwt/Personal_Projects/saanp-seedhi/store-assets"
RAW="$BASE/_src/raw"
PHONE_TPL="$BASE/_src/store-shot.tpl.html"
mkdir -p "$BASE/phone" "$BASE/tablet7" "$BASE/tablet10"
rm -f "$BASE"/phone/*.png "$BASE"/tablet7/*.png "$BASE"/tablet10/*.png

render_phone() { # src caption name
  local src="$1" cap="$2" name="$3"
  cp "$src" "$BASE/phone/screenshot-$name.png"
  echo "rendered $name"
}

render_tablet() { # src caption name size outdir
  local src="$1" cap="$2" name="$3" size="$4" outdir="$5" subtitle="$6"
  local crop="$BASE/_src/crop-$name.png"
  magick "$src" -crop 1280x2690+0+100 +repage "$crop"
  local width="${size%,*}"
  local height="${size#*,}"
  local shotHeight
  local titleX
  local titleY
  local subtitleX
  local subtitleY
  case "$size" in
    1920,1080)
      shotHeight=840
      titleX=1120
      titleY=190
      subtitleX=1120
      subtitleY=285
      ;;
    2560,1440)
      shotHeight=1120
      titleX=1460
      titleY=260
      subtitleX=1460
      subtitleY=390
      ;;
    *)
      shotHeight=840
      titleX=$((width / 2))
      titleY=$((height / 5))
      subtitleX=$((width / 2))
      subtitleY=$((height / 5 + 100))
      ;;
  esac
  magick -size "${width}x${height}" xc:'#4e1d91' \
    -fill white -draw "roundrectangle 96,96 $((width - 96)),$((height - 96)) 40,40" \
    -fill '#f3efe4' -draw "roundrectangle 106,106 $((width - 106)),$((height - 106)) 34,34" \
    \( "$crop" -resize x$shotHeight \) -gravity west -geometry +160+0 -composite \
    -font /System/Library/Fonts/Kohinoor.ttc -fill '#241029' -pointsize 72 -annotate +${titleX}+${titleY} "$cap" \
    -font /System/Library/Fonts/Kohinoor.ttc -fill '#4b3a57' -pointsize 34 -annotate +${subtitleX}+${subtitleY} "$subtitle" \
    "$BASE/$outdir/screenshot-$name.png"
  echo "rendered $outdir/$name"
}

render_phone "$RAW/home.png" "आवाज़ से खेलें साँप-सीढ़ी" "01-home-voice"
render_phone "$RAW/g00.png"  "पूरा बोर्ड, पूरी रणनीति" "02-board-overview"
render_phone "$RAW/g11.png"  "चिंटू के साथ चुनौती" "03-chintu-challenge"
render_phone "$RAW/g19.png"  "हर चाल हिंदी में सुनाई" "04-hindi-audio"

render_tablet "$RAW/home.png" "आवाज़ से खेलें साँप-सीढ़ी" "01-home-voice" "1920,1080" "tablet7" "सुनिए, सोचिए, और साँप-सीढ़ी की हर चाल को महसूस कीजिए।"
render_tablet "$RAW/g00.png"  "पूरा बोर्ड, पूरी रणनीति" "02-board-overview" "1920,1080" "tablet7" "बड़े स्क्रीन पर हर साँप और सीढ़ी एक नज़र में।"
render_tablet "$RAW/g11.png"  "चिंटू के साथ चुनौती" "03-chintu-challenge" "1920,1080" "tablet7" "चिंटू के साथ टक्कर, अब और भी ज़्यादा मज़ेदार।"
render_tablet "$RAW/g19.png"  "हर चाल हिंदी में सुनाई" "04-hindi-audio" "1920,1080" "tablet7" "आवाज़ के सहारे चालें सुनें और खेल आगे बढ़ाएँ।"

render_tablet "$RAW/home.png" "आवाज़ से खेलें साँप-सीढ़ी" "01-home-voice" "2560,1440" "tablet10" "सुनिए, सोचिए, और साँप-सीढ़ी की हर चाल को महसूस कीजिए।"
render_tablet "$RAW/g00.png"  "पूरा बोर्ड, पूरी रणनीति" "02-board-overview" "2560,1440" "tablet10" "बड़े स्क्रीन पर हर साँप और सीढ़ी एक नज़र में।"
render_tablet "$RAW/g11.png"  "चिंटू के साथ चुनौती" "03-chintu-challenge" "2560,1440" "tablet10" "चिंटू के साथ टक्कर, अब और भी ज़्यादा मज़ेदार।"
render_tablet "$RAW/g19.png"  "हर चाल हिंदी में सुनाई" "04-hindi-audio" "2560,1440" "tablet10" "आवाज़ के सहारे चालें सुनें और खेल आगे बढ़ाएँ।"

echo "=== outputs ==="
for f in "$BASE"/phone/*.png "$BASE"/tablet7/*.png "$BASE"/tablet10/*.png; do
  echo "$(sips -g pixelWidth -g pixelHeight "$f" 2>/dev/null | awk '/pixel/{print $2}' | paste -sd x -)  ${f##*/}"
done
