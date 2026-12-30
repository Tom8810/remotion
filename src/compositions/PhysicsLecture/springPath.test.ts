import { describe, expect, it } from 'vitest'

import { buildSpringPath } from './springPath'

const params = {
  anchorY: 0,
  massY: 100,
  centerX: 50,
  coilWidth: 20,
  coilCount: 3,
  leadLength: 10,
}

const pointsOf = (path: string) =>
  path.split(' ').map((point) => point.split(',').map(Number))

describe('buildSpringPath', () => {
  it('上端から始まり、おもりの位置で終わる', () => {
    const points = pointsOf(buildSpringPath(params))

    expect(points[0]).toEqual([50, 0])
    expect(points.at(-1)).toEqual([50, 100])
  })

  it('おもりが下がっても巻き数は変わらない', () => {
    const short = pointsOf(buildSpringPath(params))
    const long = pointsOf(buildSpringPath({ ...params, massY: 200 }))

    expect(long).toHaveLength(short.length)
  })
})
