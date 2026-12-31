import {
  type LonLat,
  northAngle,
  type Point,
  project,
} from './projection.ts'

const SCREEN_WIDTH = 1080

/** 地図のどこを、どれだけの幅で映すか。 */
export type View = {
  /** 画面の中央に置く場所。ここの北が真上を向く。 */
  readonly center: LonLat
  /** 画面の横幅に入る距離（km）。 */
  readonly width: number
  /** center を置く、画面の上からの位置（px）。 */
  readonly focusY?: number
}

export type Camera = {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly rotation: number
  readonly focusY: number
}

const mix = (a: number, b: number, t: number): number => a + (b - a) * t

const resolve = ({ center, width, focusY = 930 }: View): Camera => {
  const [x, y] = project(center)
  return { x, y, width, rotation: -northAngle(center), focusY }
}

/** 2 つの見え方の間のカメラ。t は 0 で from、1 で to。 */
export const cameraBetween = (from: View, to: View, t: number): Camera => {
  const a = resolve(from)
  const b = resolve(to)
  return {
    x: mix(a.x, b.x, t),
    y: mix(a.y, b.y, t),
    // 幅は比で変えると、寄る速さが一定に見える。
    width: a.width * (b.width / a.width) ** t,
    rotation: mix(a.rotation, b.rotation, t),
    focusY: mix(a.focusY, b.focusY, t),
  }
}

/** km を px にする倍率。 */
export const pixelsPerKm = ({ width }: Camera): number => SCREEN_WIDTH / width

/** 地図（km）から画面（px）への変換。CSS と SVG の matrix() の 6 つの値。 */
export const cameraMatrix = (
  camera: Camera,
): readonly [number, number, number, number, number, number] => {
  const scale = pixelsPerKm(camera)
  const angle = (camera.rotation * Math.PI) / 180
  const a = scale * Math.cos(angle)
  const b = scale * Math.sin(angle)
  return [
    a,
    b,
    -b,
    a,
    SCREEN_WIDTH / 2 - a * camera.x + b * camera.y,
    camera.focusY - b * camera.x - a * camera.y,
  ]
}

/** 経度と緯度の場所が、画面のどこ（px）に映るか。 */
export const toScreen = (camera: Camera, place: LonLat): Point => {
  const [a, b, c, d, e, f] = cameraMatrix(camera)
  const [x, y] = project(place)
  return [a * x + c * y + e, b * x + d * y + f]
}

type Stop = { readonly at: number; readonly view: View }

/** 決めたフレームで、決めた見え方を通るカメラ。止まるときと動き出しは滑らかにする。 */
export const cameraAlong = (
  frame: number,
  stops: readonly [Stop, ...Stop[]],
): Camera => {
  const next = stops.findIndex(({ at }) => at > frame)
  const to = stops[next === -1 ? stops.length - 1 : next]
  const from = stops[Math.max((next === -1 ? stops.length : next) - 1, 0)]
  const span = to.at - from.at
  const t = span > 0 ? (frame - from.at) / span : 1
  return cameraBetween(from.view, to.view, t * t * (3 - 2 * t))
}
