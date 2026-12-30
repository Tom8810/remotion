import { describe, expect, it } from 'vitest'

import { parseStoryboard } from './storyboard.ts'

const storyboard = `# SpringSale

## カット

| 番号 | 時間 | 画面 | コピー |
| --- | --- | --- | --- |
| A-1 | 0:00-0:03 | 空 | 「春」 |
| B-1 | 0:03-1:02.5 | a \\| b | |

## 音

### ナレーション

説明の文。

| 番号 | 始まり | 終わりの限度 | 原稿 | 長さ |
| --- | --- | --- | --- | --- |
| A-1 | 0.2 | 3.0 | 春が、来ました。 | 1.20 秒 |

### 効果音

| 番号 | 時刻 | 音 |
| --- | --- | --- |
| A-1 | 1.0 | 風 |
`

describe('parseStoryboard', () => {
  it('カットの時間を秒で読む', () => {
    expect(parseStoryboard(storyboard).cuts).toEqual([
      { cut: 'A-1', from: 0, until: 3 },
      { cut: 'B-1', from: 3, until: 62.5 },
    ])
  })

  it('ナレーションの表だけを読み、ほかの表は混ぜない', () => {
    expect(parseStoryboard(storyboard).narration).toEqual([
      { cut: 'A-1', from: 0.2, until: 3, text: '春が、来ました。' },
    ])
  })

  it('ナレーションの章がなければ null にする', () => {
    const [withoutSound] = storyboard.split('## 音')

    expect(parseStoryboard(withoutSound).narration).toBeNull()
  })

  it('時刻が読めない行と、必要な列がない表はエラーにする', () => {
    expect(() =>
      parseStoryboard(storyboard.replace('0:00-0:03', '最初')),
    ).toThrow('A-1')
    expect(() => parseStoryboard(storyboard.replace('| 0.2 |', '| |'))).toThrow(
      '始まり',
    )
    expect(() =>
      parseStoryboard(storyboard.replace('終わりの限度', '終わり')),
    ).toThrow('終わりの限度')
  })
})
