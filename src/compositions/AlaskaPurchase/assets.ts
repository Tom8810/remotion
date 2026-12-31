import type { Asset } from '../../assets/types'

/** この動画だけで使う素材。国の形（map/shapes.json）の取得元は CLAUDE.md に書く。 */
export const assets: readonly Asset[] = [
  {
    kind: 'image',
    file: 'projects/AlaskaPurchase/image/relief.jpg',
    original: 'projects/AlaskaPurchase/SR_50M.zip',
    description:
      '北太平洋を中心にした山の起伏の陰影。灰色の画像で、地図に overlay で重ねる。文字や国境はない',
    origin: {
      type: 'external',
      url: 'https://naciscdn.org/naturalearth/50m/raster/SR_50M.zip',
      license: 'Natural Earth（パブリックドメイン・商用可・クレジット不要）',
      credit: null,
    },
    width: 3750,
    height: 3750,
  },
]
