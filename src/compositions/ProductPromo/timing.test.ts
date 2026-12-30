import { describe, expect, it } from 'vitest'

import {
  calculateTotalDuration,
  FEATURE_DURATION,
  INTRO_DURATION,
  OUTRO_DURATION,
} from './timing'

const feature = { label: '見出し', description: '説明' }

describe('calculateTotalDuration', () => {
  it('feature がなければイントロとアウトロだけになる', () => {
    expect(calculateTotalDuration({ features: [] })).toBe(
      INTRO_DURATION + OUTRO_DURATION,
    )
  })

  it('feature を 1 つ足すごとに 1 枚分伸びる', () => {
    const one = calculateTotalDuration({ features: [feature] })
    const two = calculateTotalDuration({ features: [feature, feature] })

    expect(two - one).toBe(FEATURE_DURATION)
  })
})
