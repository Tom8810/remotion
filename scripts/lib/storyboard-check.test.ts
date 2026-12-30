import { describe, expect, it } from 'vitest'

import type { Narration } from '../../src/assets/narration.ts'
import type { Storyboard } from './storyboard.ts'
import { findStoryboardProblems } from './storyboard-check.ts'

const lines = [
  { cut: 'A-1', from: 0.2, until: 3, text: '春です。' },
  { cut: 'B-1', from: 3.5, until: 6, text: '夏です。' },
]
const narration: Narration = {
  voice: { speaker: '声', style: 'ノーマル', speed: 1 },
  lines,
}
const storyboard: Storyboard = {
  cuts: [
    { cut: 'A-1', from: 0, until: 3 },
    { cut: 'B-1', from: 3, until: 6 },
  ],
  narration: lines,
}
const audio = (cut: string, from: string): string =>
  `<Audio src={staticFile('projects/SpringSale/narration/${cut}.wav')} ${from} />`
const soundtrack = `<>${audio('A-1', 'from={0.2 * fps}')}${audio('B-1', 'from={105}')}<Audio src={staticFile('library/audio/pop.mp3')} from={when} /></>`

const check = (changes: Partial<Parameters<typeof findStoryboardProblems>[0]>) =>
  findStoryboardProblems({
    videoId: 'SpringSale',
    fps: 30,
    durationInFrames: 180,
    storyboard,
    narration,
    soundtrack,
    ...changes,
  })

describe('findStoryboardProblems', () => {
  it('3 か所がそろっていれば空を返す', () => {
    expect(check({})).toEqual([])
  })

  it('音を置く前と、声を決める前は、絵コンテと原稿だけを比べる', () => {
    expect(check({ soundtrack: null })).toEqual([])
    expect(
      check({ narration: { ...narration, voice: null }, soundtrack: '<></>' }),
    ).toEqual([])
  })

  it('原稿の文言と時刻のずれを見つける', () => {
    const changed = [{ ...lines[0], text: '冬です。', from: 0.3 }, lines[1]]
    const problems = check({ storyboard: { ...storyboard, narration: changed } })

    expect(problems).toHaveLength(2)
    expect(problems[0]).toContain('冬です。')
    expect(problems[1]).toContain('0.3')
  })

  it('片方にしかない行を見つける', () => {
    expect(
      check({ storyboard: { ...storyboard, narration: [lines[0]] } }),
    ).toEqual(['B-1: 原稿にあるが、絵コンテの「ナレーション」にない'])
    expect(
      check({
        storyboard: {
          ...storyboard,
          narration: [...lines, { cut: 'C-1', from: 7, until: 8, text: '秋' }],
        },
      }),
    ).toEqual(['C-1: 絵コンテの「ナレーション」にあるが、原稿にない'])
  })

  it('カットの時間からはみ出す声を見つける', () => {
    const cuts = [storyboard.cuts[0], { cut: 'B-1', from: 3, until: 5 }]
    const checkCuts = (changed: typeof cuts, durationInFrames: number) =>
      check({ storyboard: { ...storyboard, cuts: changed }, durationInFrames })

    expect(checkCuts(cuts, 150)[0]).toContain('カットの時間')
    expect(checkCuts([cuts[0]], 90)[0]).toContain('「カット」にない')
  })

  it('声の置き忘れ、置きすぎ、時刻のずれを見つける', () => {
    const a = audio('A-1', 'from={0.2 * fps}')

    expect(check({ soundtrack: `<>${a}</>` })[0]).toContain('置いていない')
    expect(
      check({ soundtrack: `<>${a}${a}${audio('B-1', 'from={105}')}</>` })[0],
    ).toContain('2 回')
    expect(
      check({ soundtrack: `<>${a}${audio('B-1', 'from={120}')}</>` })[0],
    ).toContain('4.00 秒')
    expect(
      check({ soundtrack: `<>${a}${audio('B-1', 'from={start}')}</>` })[0],
    ).toContain('読み取れない')
    expect(check({ soundtrack: `<>${a}${audio('B-1', '')}</>` })[0]).toContain(
      '0.00 秒',
    )
  })

  it('絵コンテと動画の尺の違いを見つける', () => {
    expect(check({ durationInFrames: 120 })[0]).toContain('4 秒')
  })

  it('時刻が決まらない置き方と、原稿から消した声の置き残しを見つける', () => {
    const a = audio('A-1', 'from={0.2 * fps}')
    const b = audio('B-1', 'from={105}')
    const nested = `<Sequence from={90}>${audio('B-1', 'from={15}')}</Sequence>`

    expect(check({ soundtrack: `<>${a}${nested}</>` })[0]).toContain(
      '<Sequence> の外',
    )
    expect(
      check({ soundtrack: `<>${a}${audio('B-1', '{...late}')}</>` })[0],
    ).toContain('読み取れない')
    expect(
      check({ soundtrack: `<>${a}${b}${audio('C-1', 'from={1}')}</>` }),
    ).toEqual([
      '原稿にない声を Soundtrack.tsx に置いている: projects/SpringSale/narration/C-1.wav',
    ])
  })

  it('絵コンテや、ナレーションの章がないことを見つける', () => {
    expect(check({ storyboard: null })).toEqual([
      '絵コンテがない: storyboards/SpringSale.md',
    ])
    expect(
      check({ storyboard: { ...storyboard, narration: null } }),
    ).toHaveLength(1)
  })
})
