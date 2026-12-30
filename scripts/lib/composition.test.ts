import { describe, expect, it } from 'vitest'

import { parseComposition } from './composition.ts'

const root = `
  <Composition id="SpringSale" component={SpringSale}
    durationInFrames={20 * 30} fps={30} width={1080} height={1920} />
  <Composition id="Other" component={Other}
    durationInFrames={getDuration()} fps={30} width={1080} height={1920} />
`

describe('parseComposition', () => {
  it('登録された動画の fps、尺、大きさを読む', () => {
    expect(parseComposition(root, 'SpringSale')).toEqual({
      fps: 30,
      durationInFrames: 600,
      width: 1080,
      height: 1920,
    })
  })

  it('登録がない動画と、数字で書かれていない値はエラーにする', () => {
    expect(() => parseComposition(root, 'Missing')).toThrow('登録されていません')
    expect(() => parseComposition(root, 'Other')).toThrow('durationInFrames')
  })
})
