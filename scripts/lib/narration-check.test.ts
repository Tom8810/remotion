import { describe, expect, it } from 'vitest'

import type { Narration } from '../../src/assets/narration.ts'
import {
  findNarrationProblems,
  narrationFiles,
  parseNarration,
} from './narration-check.ts'

const voice = { speaker: '声の名前', style: 'ノーマル', speed: 1 }
const narration: Narration = {
  voice,
  lines: [
    { cut: 'A-1', from: 0.2, until: 3, text: '最初の文。' },
    { cut: 'A-2', from: 3.2, until: 6, text: '次の文。', reading: 'つぎのぶん。' },
  ],
}
const manifest = {
  voice,
  lines: [
    { cut: 'A-1', spoken: '最初の文。', durationInSeconds: 2.8 },
    { cut: 'A-2', spoken: 'つぎのぶん。', durationInSeconds: 2 },
  ],
}

describe('findNarrationProblems', () => {
  it('原稿と音声が合っていれば空を返す', () => {
    expect(findNarrationProblems(narration, manifest)).toEqual([])
  })

  it('音声をまだ作っていなければ、原稿だけを確かめる', () => {
    expect(findNarrationProblems({ ...narration, voice: null }, null)).toEqual(
      [],
    )
  })

  it('限度を超えた音声を、超えた秒数とともに報告する', () => {
    const [first, second] = manifest.lines
    expect(
      findNarrationProblems(narration, {
        ...manifest,
        lines: [{ ...first, durationInSeconds: 3.1 }, second],
      }),
    ).toEqual(['A-1: 声が 0.30 秒はみ出す（3.10 秒。枠は 2.80 秒）'])
  })

  it('原稿を直したのに作り直していない音声を報告する', () => {
    const [first, second] = narration.lines
    expect(
      findNarrationProblems(
        { ...narration, lines: [{ ...first, text: '直した文。' }, second] },
        manifest,
      ),
    ).toEqual(['A-1: 原稿を変えたあと、音声を作り直していない'])
  })

  it('声の設定を変えたら、作り直すよう報告する', () => {
    expect(
      findNarrationProblems(
        { ...narration, voice: { ...voice, speed: 1.1 } },
        manifest,
      ),
    ).toEqual(['声の設定を変えたあと、音声を作り直していない'])
  })

  it('声を決めたのに音声を作っていなければ報告する', () => {
    expect(findNarrationProblems(narration, null)).toEqual([
      '声を決めたあと、音声をまだ作っていない',
    ])
  })

  it('記録はあるのに音声ファイルがないカットを報告する', () => {
    const [first, second] = manifest.lines
    expect(
      findNarrationProblems(narration, {
        ...manifest,
        lines: [first, { ...second, durationInSeconds: null }],
      }),
    ).toEqual(['A-2: 音声がない'])
  })

  it('音声のないカットを報告する', () => {
    expect(
      findNarrationProblems(narration, {
        ...manifest,
        lines: manifest.lines.slice(0, 1),
      }),
    ).toEqual(['A-2: 音声がない'])
  })

  it('時間の逆転、重なり、番号の重複、空の文を報告する', () => {
    expect(
      findNarrationProblems(
        {
          voice: null,
          lines: [
            { cut: 'A-1', from: 2, until: 1, text: '文。' },
            { cut: 'A-2', from: 3, until: 5, text: '文。' },
            { cut: 'A-2', from: 4, until: 6, text: ' ' },
          ],
        },
        null,
      ),
    ).toEqual([
      'A-1: 終わりの限度が、始まりより前にある',
      'A-2: 前の文と時間が重なっている',
      'A-2: カット番号が重複している',
      'A-2: 原稿が空',
    ])
  })
})

describe('narrationFiles', () => {
  it('カットごとの音声と記録ファイルを、public/ からの相対パスで返す', () => {
    expect(narrationFiles('Demo', narration)).toEqual([
      'projects/Demo/narration/A-1.wav',
      'projects/Demo/narration/A-2.wav',
      'projects/Demo/narration/manifest.json',
    ])
  })
})

describe('parseNarration', () => {
  const [line] = narration.lines

  it('正しい原稿はそのまま返す', () => {
    expect(parseNarration(narration)).toEqual(narration)
  })

  it.each([
    ['出力先の外を指すカット番号', { ...line, cut: '../A-1' }],
    ['空の読み', { ...line, reading: ' ' }],
    ['数でない時刻', { ...line, from: Number.NaN }],
  ])('%sはエラーにする', (_, broken) => {
    expect(() => parseNarration({ voice, lines: [broken] })).toThrow()
  })

  it('0 以下の速さはエラーにする', () => {
    expect(() =>
      parseNarration({ ...narration, voice: { ...voice, speed: 0 } }),
    ).toThrow()
  })
})
