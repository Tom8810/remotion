import { describe, expect, it } from 'vitest'

import type { Asset } from '../../src/assets/types.ts'
import { listCredits } from './credits.ts'

const asset = (file: string, credit: string | null): Asset => ({
  kind: 'audio',
  file,
  original: file,
  description: '音',
  origin: { type: 'external', url: 'https://example.com', license: '', credit },
  durationInSeconds: 1,
})

describe('listCredits', () => {
  it('声と、使っている素材のうち表記が必要なものだけを、重ねずに返す', () => {
    const catalog = [
      asset('a.mp3', '曲: 作者A'),
      asset('b.mp3', '曲: 作者A'),
      asset('c.mp3', null),
      asset('unused.mp3', '使っていない曲'),
    ]
    const voice = { speaker: '声の人', style: 'ノーマル', speed: 1 }

    expect(listCredits(['a.mp3', 'b.mp3', 'c.mp3'], catalog, voice)).toEqual([
      'VOICEVOX:声の人',
      '曲: 作者A',
    ])
    expect(listCredits(['c.mp3'], catalog, null)).toEqual([])
  })
})
