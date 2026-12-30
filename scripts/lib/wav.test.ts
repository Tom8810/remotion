import { describe, expect, it } from 'vitest'

import { createSilentWav } from './wav-fixture.ts'
import { readWavDuration } from './wav.ts'

describe('readWavDuration', () => {
  it('長さを秒で返す', () => {
    expect(readWavDuration(createSilentWav(1.5))).toBeCloseTo(1.5)
  })

  it('音の前に別の情報が挟まっていても読める', () => {
    expect(readWavDuration(createSilentWav(2, { withListChunk: true }))).toBe(2)
  })

  it('途中で切れていればエラーにする', () => {
    const wav = createSilentWav(2)
    expect(() => readWavDuration(wav.subarray(0, wav.length / 2))).toThrow(
      '途中で切れて',
    )
  })

  it('音が空ならエラーにする', () => {
    expect(() => readWavDuration(createSilentWav(0))).toThrow('空')
  })

  it('1 秒あたりのデータ量が 0 ならエラーにする', () => {
    const wav = createSilentWav(1)
    const broken = Buffer.from(wav)
    broken.writeUInt32LE(0, 28)
    expect(() => readWavDuration(broken)).toThrow('空')
  })

  it('WAV でなければエラーにする', () => {
    expect(() => readWavDuration(Buffer.from('{"detail":"error"}'))).toThrow(
      'WAV',
    )
  })
})
