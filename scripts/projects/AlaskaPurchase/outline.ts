import {
  type LonLat,
  type Point,
  project,
} from '../../../src/compositions/AlaskaPurchase/map/projection.ts'

import type { Ring } from './shapefile.ts'

/** これより長い辺は、途中に点を足す（度）。緯線に沿う国境を曲線にするため。 */
const MAX_STEP = 0.5
/** 前の点からこれより近い点は省く（km）。画面では 1px に満たない。 */
const MIN_DISTANCE = 1.5
/** 日付変更線で切れた国の継ぎ目に、すき間が見えないように重ねる幅（度）。 */
const SEAM_OVERLAP = 0.15

const isSeam = ([lon]: LonLat): boolean => Math.abs(lon) > 179.99

const densify = (ring: Ring): readonly LonLat[] =>
  ring.flatMap(([lon, lat], i): readonly LonLat[] => {
    if (i === 0) return [[lon, lat]]
    const [fromLon, fromLat] = ring[i - 1]
    const steps = Math.ceil(
      Math.max(Math.abs(lon - fromLon), Math.abs(lat - fromLat)) / MAX_STEP,
    )
    return Array.from({ length: Math.max(steps, 1) }, (_, j): LonLat => {
      const t = (j + 1) / Math.max(steps, 1)
      return [fromLon + (lon - fromLon) * t, fromLat + (lat - fromLat) * t]
    })
  })

const simplify = (points: readonly Point[]): readonly Point[] => {
  const kept: Point[] = []
  points.forEach((point, i) => {
    const last = kept.at(-1)
    const isEnd = i === points.length - 1
    if (
      !last ||
      isEnd ||
      Math.hypot(point[0] - last[0], point[1] - last[1]) >= MIN_DISTANCE
    ) {
      kept.push(point)
    }
  })
  return kept
}

const toPath = (points: readonly Point[], end = ''): string =>
  points.length < 2
    ? ''
    : `M${simplify(points)
        .map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`)
        .join('L')}${end}`

/** 塗りつぶし用の path。 */
export const fillPath = (rings: readonly Ring[], center?: LonLat): string =>
  rings
    .map((ring) => {
      const overlapped = densify(ring).map(
        ([lon, lat]): LonLat =>
          isSeam([lon, lat]) && lon < 0 ? [180 - SEAM_OVERLAP, lat] : [lon, lat],
      )
      return toPath(
        overlapped.map((place) => project(place, center)),
        'Z',
      )
    })
    .join('')

/** 条件に合う辺だけをつないだ、線用の path。 */
export const linePath = (
  rings: readonly Ring[],
  includes: (from: LonLat, to: LonLat) => boolean,
  center?: LonLat,
): string =>
  rings
    .map((ring) => {
      const runs: LonLat[][] = []
      ring.slice(1).forEach((to, i) => {
        const from = ring[i]
        if (!includes(from, to)) return
        const last = runs.at(-1)
        if (last?.at(-1) === from) last.push(to)
        else runs.push([from, to])
      })
      return runs
        .map((run) =>
          toPath(densify(run).map((place) => project(place, center))),
        )
        .join('')
    })
    .join('')

/** 海岸線と国境。日付変更線の継ぎ目は、本当の境ではないので引かない。 */
export const outlinePath = (rings: readonly Ring[], center?: LonLat): string =>
  linePath(rings, (from, to) => !(isSeam(from) && isSeam(to)), center)
