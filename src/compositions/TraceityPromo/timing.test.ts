import { describe, expect, it } from 'vitest'

import { seconds } from '../../config/video'
import {
  SCENE_ORDER,
  sceneDuration,
  sceneStart,
  TOTAL_DURATION,
} from './timing'

describe('TraceityPromo の尺', () => {
  it('全体が絵コンテどおり 45 秒になる', () => {
    expect(TOTAL_DURATION).toBe(seconds(45))
  })

  it('シーンが隙間も重なりもなく並ぶ', () => {
    const ends = SCENE_ORDER.map((id) => sceneStart(id) + sceneDuration(id))
    const starts = SCENE_ORDER.map(sceneStart)

    expect(starts).toEqual([0, ...ends.slice(0, -1)])
    expect(ends.at(-1)).toBe(TOTAL_DURATION)
  })
})
