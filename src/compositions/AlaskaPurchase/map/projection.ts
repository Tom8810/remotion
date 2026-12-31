/** 経度と緯度（度）。西経と南緯は負の数。 */
export type LonLat = readonly [number, number]
/** 地図の上の位置（km）。x は右、y は下が正。 */
export type Point = readonly [number, number]

export const EARTH_RADIUS = 6371.0088

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180
const toDegrees = (radians: number): number => (radians * 180) / Math.PI

/** ランベルト正積方位図法。どこでも面積が正しく、中心の近くほど形も正しい。 */
export const project = (
  [lon, lat]: LonLat,
  [centerLon, centerLat]: LonLat = MAP_CENTER,
): Point => {
  const phi = toRadians(lat)
  const phi0 = toRadians(centerLat)
  const delta = toRadians(lon - centerLon)
  const cosine =
    Math.sin(phi0) * Math.sin(phi) +
    Math.cos(phi0) * Math.cos(phi) * Math.cos(delta)
  // 中心の真裏では 0 で割ることになるので、わずかに避ける。
  const k = EARTH_RADIUS * Math.sqrt(2 / Math.max(1 + cosine, 1e-9))
  return [
    k * Math.cos(phi) * Math.sin(delta),
    -k *
      (Math.cos(phi0) * Math.sin(phi) -
        Math.sin(phi0) * Math.cos(phi) * Math.cos(delta)),
  ]
}

/** project の逆。経度は -180〜180 で返す。 */
export const unproject = (
  [x, y]: Point,
  [centerLon, centerLat]: LonLat = MAP_CENTER,
): LonLat => {
  const rho = Math.hypot(x, y)
  if (rho < 1e-9) return [centerLon, centerLat]
  const phi0 = toRadians(centerLat)
  const c = 2 * Math.asin(Math.min(1, rho / (2 * EARTH_RADIUS)))
  const up = -y
  const phi = Math.asin(
    Math.cos(c) * Math.sin(phi0) + (up * Math.sin(c) * Math.cos(phi0)) / rho,
  )
  const lambda = Math.atan2(
    x * Math.sin(c),
    rho * Math.cos(phi0) * Math.cos(c) - up * Math.sin(phi0) * Math.sin(c),
  )
  const lon = centerLon + toDegrees(lambda)
  return [((((lon + 180) % 360) + 360) % 360) - 180, toDegrees(phi)]
}

/** その場所の北が、真上から時計回りに何度傾いているか。 */
export const northAngle = (
  [lon, lat]: LonLat,
  center: LonLat = MAP_CENTER,
): number => {
  const [x0, y0] = project([lon, lat - 0.01], center)
  const [x1, y1] = project([lon, lat + 0.01], center)
  return toDegrees(Math.atan2(x1 - x0, y0 - y1))
}

/** 地図全体の中心。アラスカとアメリカ本土の両方で、形の崩れが小さい位置。 */
export const MAP_CENTER: LonLat = [-140, 58]
