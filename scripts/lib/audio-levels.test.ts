import { describe, expect, it } from 'vitest'

import {
  compareWithVoice,
  findSilences,
  parseLoudness,
  searchGain,
} from './audio-levels.ts'

const RATE = 1000
const FPS = 10
const tone = (seconds: number, amplitude: number, hertz = 100): Float32Array =>
  Float32Array.from(
    { length: seconds * RATE },
    (_, i) => amplitude * Math.sin((2 * Math.PI * hertz * i) / RATE),
  )
const join = (...parts: readonly Float32Array[]): Float32Array =>
  Float32Array.from(parts.flatMap((part) => [...part]))
const add = (a: Float32Array, b: Float32Array): Float32Array =>
  a.map((value, i) => value + (b[i] ?? 0))

describe('compareWithVoice', () => {
  const voice = tone(2, 0.5)

  it('声の平均と、ほかの音のいちばん大きいところの差を返す', () => {
    const effect = join(tone(1, 0.05, 230), tone(1, 0.25, 230))
    const mix = join(tone(1, 0), add(voice, effect))
    const result = compareWithVoice(mix, voice, 1, RATE, FPS)

    expect(result.differenceInDb).toBeCloseTo(6, 0)
    expect(result.at).toBeCloseTo(2)
  })

  it('声だけなら、差は無限大になる', () => {
    expect(compareWithVoice(voice, voice, 0, RATE, FPS).differenceInDb).toBe(
      Number.POSITIVE_INFINITY,
    )
  })

  it('声が入っていないことと、途中で切れていることが分かる', () => {
    const missing = compareWithVoice(tone(3, 0.1, 230), voice, 0, RATE, FPS)
    const cut = compareWithVoice(tone(1, 0.5), voice, 0, RATE, FPS)
    const afterEnd = compareWithVoice(tone(1, 0.5), voice, 5, RATE, FPS)

    expect(missing.gain).toBeCloseTo(0, 1)
    expect(cut.gain).toBeCloseTo(0.5, 1)
    expect(afterEnd.gain).toBe(0)
    expect(compareWithVoice(voice, voice, 0, RATE, FPS).gain).toBeCloseTo(1)
  })

  it('フレームに丸めて置かれた声も、正しい位置で比べる', () => {
    const mix = join(tone(1, 0), voice)

    expect(
      compareWithVoice(mix, voice, 1.04, RATE, FPS).differenceInDb,
    ).toBeGreaterThan(40)
  })

  it('無音の声はエラーにする', () => {
    expect(() =>
      compareWithVoice(voice, tone(1, 0), 0, RATE, FPS),
    ).toThrow('無音')
  })

  it('声の間が長くても、声の平均は小さくならない', () => {
    const paused = join(tone(1, 0.5), tone(2, 0), tone(1, 0.5))
    const mix = add(paused, tone(4, 0.25, 230))

    expect(compareWithVoice(mix, paused, 0, RATE, FPS).differenceInDb).toBeCloseTo(
      6,
      0,
    )
  })
})

describe('findSilences', () => {
  it('0.5 秒以上の無音だけを返す', () => {
    const samples = join(tone(1, 0.5), tone(1, 0), tone(1, 0.5), tone(0.3, 0))

    expect(findSilences(samples, RATE)).toEqual([{ from: 1, until: 2 }])
    expect(findSilences(tone(2, 0), RATE)).toEqual([{ from: 0, until: 2 }])
  })
})

describe('parseLoudness', () => {
  it('最後のまとめから、全体の音量とピークを読む', () => {
    const log = `t: 1 I: -30.0 LUFS\n  Integrated loudness:\n    I:         -21.6 LUFS\n  True peak:\n    Peak:       -4.8 dBFS\n`

    expect(parseLoudness(log)).toEqual({ integrated: -21.6, peak: -4.8 })
  })

  it('無音のピークは負の無限大にし、読めなければエラーにする', () => {
    const silent = '    I:  -70.0 LUFS\n    Peak:  -inf dBFS\n'

    expect(parseLoudness(silent).peak).toBe(Number.NEGATIVE_INFINITY)
    expect(() => parseLoudness('error')).toThrow('音量')
  })
})

describe('searchGain', () => {
  it('頭を抑えて小さくなるぶんを、測りながら補う', () => {
    const result = searchGain((gain) => -22 + gain * 0.9, -22, -14)

    expect(result.integrated).toBeGreaterThanOrEqual(-14.3)
    expect(result.gain).toBeGreaterThan(8)
  })

  it('上げても近づかないときは、上げ幅を増やし続けない', () => {
    const result = searchGain(() => -16.5, -15.4, -14)

    expect(result).toEqual({ gain: expect.closeTo(1.4), integrated: -16.5 })
  })

  it('小さすぎる音は、上限で止める', () => {
    const result = searchGain((gain) => -55 + gain, -55, -14)

    expect(result).toEqual({ gain: 20, integrated: -35 })
  })
})
