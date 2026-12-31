import type { View } from './camera'

/**
 * カットのつなぎ目で使う見え方。前のカットの最後と次のカットの最初で同じものを使い、
 * 地図が飛ばないようにする。
 */
export const VIEWS = {
  /** A-1 の最初。アラスカとアメリカ本土が両方入る。 */
  continent: { center: [-119, 50], width: 6700, focusY: 960 },
  /** A-1 の最後。 */
  continentNear: { center: [-124, 53], width: 6000, focusY: 960 },
  /** A-2 の最後。ベーリング海峡が中央。 */
  strait: { center: [-170, 63], width: 4300, focusY: 980 },
  /** B-1 の最後。 */
  alaska: { center: [-151, 62.2], width: 2900, focusY: 930 },
  /** B-2 の最後。アラスカとイギリス領が並ぶ。 */
  frontier: { center: [-131, 61], width: 4900, focusY: 930 },
  /** C-1 の最後。アラスカからアメリカ本土まで。 */
  southward: { center: [-120, 50], width: 6500, focusY: 980 },
  /** C-2 の最後。 */
  alaskaPriced: { center: [-151, 62.5], width: 2900, focusY: 860 },
  /** C-3 の最後。アラスカの下に、日本を並べる海が入る。 */
  comparison: { center: [-151, 60], width: 4100, focusY: 740 },
  /** D-2 の最後。 */
  alaskaGold: { center: [-152, 62.5], width: 2700, focusY: 930 },
} as const satisfies Record<string, View>
