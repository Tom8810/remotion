import { describe, expect, it } from 'vitest'

import { cameraAlong, cameraBetween, toScreen } from './camera.ts'
import {
  EARTH_RADIUS,
  type LonLat,
  northAngle,
  project,
  unproject,
} from './projection.ts'

const shoelace = (points: readonly (readonly [number, number])[]): number =>
  Math.abs(
    points.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = points[(i + 1) % points.length]
      return sum + x * nextY - nextX * y
    }, 0),
  ) / 2

describe('project', () => {
  it('中心は原点になり、北は上、東は右になる', () => {
    const [x, y] = project([10, 50], [10, 50])
    expect(Math.hypot(x, y)).toBeCloseTo(0, 6)
    expect(project([10, 51], [10, 50])[1]).toBeLessThan(0)
    expect(project([11, 50], [10, 50])[0]).toBeGreaterThan(0)
  })

  it.each<LonLat>([
    [-153, 64],
    [-81, 27],
    [170, 66],
  ])('%s, %s の 1 度四方の面積が、球面の面積と合う', (lon, lat) => {
    const steps = Array.from({ length: 11 }, (_, i) => i / 10)
    const ring: readonly LonLat[] = [
      ...steps.map((t): LonLat => [lon + t, lat]),
      ...steps.map((t): LonLat => [lon + 1, lat + t]),
      ...steps.map((t): LonLat => [lon + 1 - t, lat + 1]),
      ...steps.map((t): LonLat => [lon, lat + 1 - t]),
    ]
    const rad = Math.PI / 180
    const expected =
      EARTH_RADIUS ** 2 *
      rad *
      (Math.sin((lat + 1) * rad) - Math.sin(lat * rad))
    expect(shoelace(ring.map((p) => project(p))) / expected).toBeCloseTo(1, 3)
  })

  it.each<LonLat>([
    [-165.4, 64.5],
    [172, 60],
    [-80, 25],
  ])('%s, %s は unproject で元に戻る', (lon, lat) => {
    const [backLon, backLat] = unproject(project([lon, lat]))
    expect(backLon).toBeCloseTo(lon, 6)
    expect(backLat).toBeCloseTo(lat, 6)
  })
})

describe('camera', () => {
  const alaska = { center: [-152, 63], width: 3000 } as const
  const america = { center: [-100, 40], width: 6000, focusY: 1000 } as const

  it('見る場所が、画面の決めた位置に来る', () => {
    const start = toScreen(cameraBetween(alaska, america, 0), alaska.center)
    const end = toScreen(cameraBetween(alaska, america, 1), america.center)
    expect(start.map(Math.round)).toEqual([540, 930])
    expect(end.map(Math.round)).toEqual([540, 1000])
  })

  it('見る場所の北が、真上を向く', () => {
    expect(Math.abs(northAngle(america.center))).toBeGreaterThan(10)
    const camera = cameraBetween(america, america, 0)
    const [x0, y0] = toScreen(camera, [-100, 40])
    const [x1, y1] = toScreen(camera, [-100, 40.5])
    expect(x1).toBeCloseTo(x0, 0)
    expect(y1).toBeLessThan(y0)
  })

  it('決めたフレームで決めた見え方になり、前後では端の見え方で止まる', () => {
    const stops = [
      { at: 10, view: alaska },
      { at: 40, view: america },
      { at: 90, view: alaska },
    ] as const
    const widthAt = (frame: number): number => cameraAlong(frame, stops).width
    expect([0, 10, 40, 90, 200].map((f) => Math.round(widthAt(f)))).toEqual([
      3000, 3000, 6000, 3000, 3000,
    ])
    expect(widthAt(25)).toBeCloseTo(Math.sqrt(3000 * 6000), 3)
  })
})
