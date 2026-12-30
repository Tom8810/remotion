import { Path } from 'three'
import { describe, expect, it } from 'vitest'

import { HOLE_SIZE, LID_SIZE, LID_THICKNESS } from './dimensions'
import { jamPose } from './jam'
import { distanceToOutline, traceOutline } from './outline'

describe('traceOutline', () => {
  it.each([0, 0.5, 1])('roundness が %s でも幅は変わらない', (roundness) => {
    const xs = traceOutline(new Path(), 6, roundness)
      .getPoints(32)
      .map(({ x }) => x)

    expect(Math.max(...xs)).toBeCloseTo(3)
    expect(Math.min(...xs)).toBeCloseTo(-3)
  })

  it('roundness が 1 なら、すべての点が中心から同じ距離にある', () => {
    traceOutline(new Path(), 6, 1)
      .getPoints(32)
      .forEach((point) => expect(point.length()).toBeCloseTo(3))
  })
})

describe('distanceToOutline', () => {
  it('四角では角が内側、円では同じ点が外側になる', () => {
    expect(distanceToOutline(2.5, 2.5, 6, 0)).toBeLessThan(0)
    expect(distanceToOutline(2.5, 2.5, 6, 1)).toBeGreaterThan(0)
  })
})

describe('jamPose', () => {
  it('垂直に立てると、縁の上の面から約 19cm 沈んで止まる', () => {
    const lidBottom = jamPose(0).y - LID_SIZE / 2
    const depthInCentimeters = (-LID_THICKNESS - lidBottom) * 10

    expect(depthInCentimeters).toBeCloseTo(19, 0)
  })

  it.each([0, 0.3, 0.6])('傾き %s でも、縁の高さでの幅が穴の幅を超えない', (lean) => {
    const { y } = jamPose(lean)
    const centerToChord = (y + LID_THICKNESS) / Math.cos(lean)
    const chord = 2 * Math.sqrt((LID_SIZE / 2) ** 2 - centerToChord ** 2)

    expect(chord).toBeLessThanOrEqual(HOLE_SIZE)
    expect(chord).toBeGreaterThan(HOLE_SIZE - 0.1)
  })
})
