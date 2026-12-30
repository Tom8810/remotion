#!/usr/bin/env bash
#
# sources/ の原本を、Remotion で使う形式に変換して public/ に置く。
#
# 出力先は原本の場所で決まる。
#   sources/library/...           -> public/library/{video,image,audio}/
#   sources/projects/<動画ID>/... -> public/projects/<動画ID>/{video,image,audio}/
#
# 動画は H.264 / yuv420p / 30fps の mp4 にする（解像度と音声は残す）。
# 透過つき WebM、画像、音声は変換せずにコピーする。
#
# 使い方: bash scripts/import-asset.sh <原本のパス> <内容がわかる名前>
#   例:   bash scripts/import-asset.sh sources/library/video/12345.mov typing-hands-closeup

set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "使い方: bash scripts/import-asset.sh <原本のパス> <内容がわかる名前>" >&2
  exit 1
fi

cd "$(dirname "${BASH_SOURCE[0]}")/.."

SOURCE="$1"
NAME="$2"

if [[ "$SOURCE" == *..* ]]; then
  echo "エラー: パスに .. は使えません: $SOURCE" >&2
  exit 1
elif [[ "$SOURCE" =~ ^sources/library/.+ ]]; then
  OUT_ROOT="public/library"
elif [[ "$SOURCE" =~ ^sources/projects/([A-Za-z0-9-]+)/.+ ]]; then
  OUT_ROOT="public/projects/${BASH_REMATCH[1]}"
else
  echo "エラー: 原本は sources/library/ か sources/projects/<動画ID>/ に置いてください: $SOURCE" >&2
  exit 1
fi

if [[ ! -f "$SOURCE" ]]; then
  echo "エラー: 原本が見つかりません: $SOURCE" >&2
  exit 1
fi

if [[ ! "$NAME" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]]; then
  echo "エラー: 名前は英小文字・数字・ハイフンで付けてください: $NAME" >&2
  exit 1
fi

EXTENSION="$(printf '%s' "${SOURCE##*.}" | tr '[:upper:]' '[:lower:]')"

case "$EXTENSION" in
  mp4 | mov | mkv | avi | m4v) OUT="$OUT_ROOT/video/$NAME.mp4" ;;
  webm) OUT="$OUT_ROOT/video/$NAME.webm" ;;
  jpg | jpeg | png | svg | webp | gif) OUT="$OUT_ROOT/image/$NAME.$EXTENSION" ;;
  mp3 | wav | m4a | aac) OUT="$OUT_ROOT/audio/$NAME.$EXTENSION" ;;
  *)
    echo "エラー: 対応していない形式です: .$EXTENSION" >&2
    exit 1
    ;;
esac

if [[ -e "$OUT" ]]; then
  echo "エラー: 同じ名前の素材がすでにあります: $OUT" >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT")"

if [[ "$OUT" == *.mp4 ]]; then
  # yuv420p は縦横が偶数でないと作れないので、端数だけ切り落とす。
  ffmpeg -hide_banner -loglevel error -n -i "$SOURCE" \
    -map 0:v:0 -map '0:a:0?' \
    -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2,fps=30" \
    -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
    -c:a aac -b:a 192k -movflags +faststart \
    "$OUT"
else
  cp "$SOURCE" "$OUT"
fi

echo "作成: $OUT"
echo "カタログに書く値:"
ffprobe -v error -show_entries stream=codec_type,width,height -show_entries format=duration \
  -of default=noprint_wrappers=1 "$OUT" 2>/dev/null || echo "（寸法を読めない形式です）"
