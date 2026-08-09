#!/usr/bin/env bash
set -e
BASE="/Users/vinrwt/Personal_Projects/saanp-seedhi/store-assets"
RAW="$BASE/_src/raw"
RESULT_FRAME="__RESULT__"   # filled in with the chosen result frame, e.g. r08
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TPL="$BASE/_src/store-shot.tpl.html"
mkdir -p "$BASE/phone" "$BASE/tablet10"
rm -f "$BASE"/phone/*.png "$BASE"/tablet10/*.png

render() { # src caption name
  local src="$1" cap="$2" name="$3"
  local crop="$BASE/_src/crop-$name.png"
  magick "$src" -crop 1280x2690+0+100 +repage "$crop"
  local html="$BASE/_src/shot-$name.html"
  sed -e "s|__CAP__|$cap|" -e "s|__IMG__|file://$crop|" "$TPL" > "$html"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --virtual-time-budget=2000 --user-data-dir="/tmp/cp-$name-p-$$" \
    --window-size=1080,1920 --screenshot="$BASE/phone/screenshot-$name.png" "file://$html" 2>/dev/null
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --virtual-time-budget=2000 --user-data-dir="/tmp/cp-$name-t-$$" \
    --window-size=1440,2560 --screenshot="$BASE/tablet10/tablet-$name.png" "file://$html" 2>/dev/null
  echo "rendered $name"
}

render "$RAW/home.png" "आवाज़ से खेलें साँप-सीढ़ी"              "1-home"
render "$RAW/g00.png"  "पूरा दृश्य बोर्ड — देखने वाले भी खेलें"    "2-board"
render "$RAW/g19.png"  "हर चाल हिंदी में बोलकर सुनाई जाती है"      "3-play"
render "$RAW/g11.png"  "दोस्त चिंटू के साथ मुक़ाबला"              "4-chintu"

echo "=== outputs ==="
for f in "$BASE"/phone/*.png "$BASE"/tablet10/*.png; do
  echo "$(sips -g pixelWidth -g pixelHeight "$f" 2>/dev/null | awk '/pixel/{print $2}' | paste -sd x -)  ${f##*/}"
done
