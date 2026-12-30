/** 3D の値を動かすときの interpolate() の共通設定。範囲の外では止める。 */
export const clamp = {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const
