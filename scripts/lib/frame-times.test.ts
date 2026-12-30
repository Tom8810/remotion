import { describe, expect, it } from 'vitest'

import { resolveFrames } from './frame-times.ts'

const video = {
  fps: 30,
  durationInFrames: 180,
  cuts: [
    { cut: 'A-1', from: 0, until: 2 },
    { cut: 'B-1', from: 2, until: 6 },
  ],
}
const frames = (args: readonly string[], cuts = video.cuts) =>
  resolveFrames(args, { ...video, cuts }).map(({ frame }) => frame)

describe('resolveFrames', () => {
  it('指定がなければ、各カットの真ん中を選ぶ', () => {
    expect(resolveFrames([], video)).toEqual([
      { frame: 30, cut: 'A-1' },
      { frame: 120, cut: 'B-1' },
    ])
  })

  it('カット番号なら、最初と真ん中と最後を選ぶ', () => {
    expect(frames(['B-1'])).toEqual([60, 120, 179])
  })

  it('秒は時刻の順に並べ、重なりを除く', () => {
    expect(frames(['5', '1.5', '1.5'])).toEqual([45, 150])
  })

  it('小数の誤差があっても、カットの最初のコマに前のカットの名前を付けない', () => {
    const cuts = [
      { cut: 'A-1', from: 0, until: 8.3 },
      { cut: 'B-1', from: 8.3, until: 10 },
    ]
    const [first] = resolveFrames(['B-1'], {
      fps: 30,
      durationInFrames: 300,
      cuts,
    })

    expect(first).toEqual({ frame: 249, cut: 'B-1' })
  })

  it('絵コンテがない動画では、全体から均等に選ぶ', () => {
    const chosen = frames([], [])

    expect(chosen).toHaveLength(10)
    expect(chosen[0]).toBe(9)
    expect(Math.max(...chosen)).toBeLessThan(180)
  })

  it('ないカット、動画の外の時刻、読めない値はエラーにする', () => {
    expect(() => frames(['C-1'])).toThrow('C-1')
    expect(() => frames(['6'])).toThrow('動画の長さ')
    expect(() => frames(['-1'])).toThrow('-1')
    expect(() => frames(['abc'])).toThrow('abc')
  })
})
