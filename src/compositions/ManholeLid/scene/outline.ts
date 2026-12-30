import type { Path } from 'three'

/** 真四角にすると角の円弧がつぶれて面が乱れるので、わずかに丸みを残す。 */
const MIN_ROUNDNESS = 0.02

/**
 * 原点を中心に、幅 size の輪郭を描く。roundness は 0 が四角、1 が円。
 * 幅を変えずに丸と四角のあいだを変形できる。
 */
export const traceOutline = <T extends Path>(
  path: T,
  size: number,
  roundness: number,
): T => {
  const half = size / 2
  const radius = half * Math.min(1, Math.max(MIN_ROUNDNESS, roundness))
  const inner = half - radius

  path.moveTo(half, -inner)
  path.lineTo(half, inner)
  path.absarc(inner, inner, radius, 0, Math.PI / 2, false)
  path.lineTo(-inner, half)
  path.absarc(-inner, inner, radius, Math.PI / 2, Math.PI, false)
  path.lineTo(-half, -inner)
  path.absarc(-inner, -inner, radius, Math.PI, Math.PI * 1.5, false)
  path.lineTo(inner, -half)
  path.absarc(inner, -inner, radius, Math.PI * 1.5, Math.PI * 2, false)
  return path
}

/** 点から輪郭までの距離。内側が負、外側が正。 */
export const distanceToOutline = (
  x: number,
  y: number,
  size: number,
  roundness: number,
): number => {
  const half = size / 2
  const radius = half * roundness
  const dx = Math.abs(x) - (half - radius)
  const dy = Math.abs(y) - (half - radius)
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0))
  return outside + Math.min(Math.max(dx, dy), 0) - radius
}
