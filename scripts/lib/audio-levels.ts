const WINDOW_SECONDS = 0.1
/** 声との差は、一瞬の音に振り回されないよう、この数だけ平均して比べる（0.3 秒）。 */
const COMPARED_WINDOWS = 3
const SILENCE_DB = -50
const MIN_SILENCE_SECONDS = 0.5
const MAX_GAIN_DB = 20

export type Loudness = {
  /** 全体の音量（LUFS）。 */
  readonly integrated: number
  /** いちばん大きい瞬間（dBFS）。 */
  readonly peak: number
}

type VoiceComparison = {
  /** 声が、ほかの音よりどれだけ大きいか。声だけなら無限大。 */
  readonly differenceInDb: number
  /** ほかの音がいちばん大きい時刻。動画の先頭からの秒数。 */
  readonly at: number
}

const toDb = (power: number): number => 10 * Math.log10(power)

/** 0.1 秒ごとの、音の強さ（二乗の平均）。 */
const measurePowers = (
  samples: Float32Array,
  rate: number,
): readonly number[] => {
  const size = Math.round(WINDOW_SECONDS * rate)
  return Array.from({ length: Math.floor(samples.length / size) }, (_, i) => {
    const window = samples.subarray(i * size, (i + 1) * size)
    return window.reduce((sum, value) => sum + value ** 2, 0) / size
  })
}

const average = (values: readonly number[]): number =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** それぞれの区間を、続く区間と合わせて平均する。 */
const smooth = (powers: readonly number[]): readonly number[] =>
  powers
    .slice(0, Math.max(1, powers.length - COMPARED_WINDOWS + 1))
    .map((_, i) => average(powers.slice(i, i + COMPARED_WINDOWS)))

/**
 * 声の平均の大きさと、声のあいだに鳴るほかの音のいちばん大きいところを比べる。
 * 完成した音から声の波形を引いた残りを、ほかの音とみなす。声の平均には、間を含めない。
 */
export const compareWithVoice = (
  mix: Float32Array,
  voice: Float32Array,
  voiceStart: number,
  rate: number,
): VoiceComparison => {
  const start = Math.round(voiceStart * rate)
  const others = smooth(
    measurePowers(
      mix.slice(start, start + voice.length).map((value, i) => value - voice[i]),
      rate,
    ),
  )
  const voicePowers = measurePowers(voice, rate)
  const threshold = Math.max(...voicePowers) / 10
  const loudest = Math.max(...others)

  return {
    differenceInDb: toDb(
      average(voicePowers.filter((power) => power > threshold)) / loudest,
    ),
    at: voiceStart + others.indexOf(loudest) * WINDOW_SECONDS,
  }
}

/** 何も聞こえない区間（0.5 秒以上）を返す。 */
export const findSilences = (
  samples: Float32Array,
  rate: number,
): readonly { readonly from: number; readonly until: number }[] => {
  const silent = measurePowers(samples, rate).map(
    (power) => toDb(power) < SILENCE_DB,
  )
  return silent
    .flatMap((isSilent, i) => {
      if (!isSilent || silent[i - 1]) return []
      const length = silent.slice(i).indexOf(false)
      return [{ start: i, end: length === -1 ? silent.length : i + length }]
    })
    .map(({ start, end }) => ({
      from: Number((start * WINDOW_SECONDS).toFixed(1)),
      until: Number((end * WINDOW_SECONDS).toFixed(1)),
    }))
    .filter(({ from, until }) => until - from >= MIN_SILENCE_SECONDS)
}

/** ffmpeg の ebur128 が最後に出すまとめを読む。 */
export const parseLoudness = (log: string): Loudness => {
  const read = (pattern: RegExp): number | null => {
    const value = [...log.matchAll(pattern)].at(-1)?.[1]
    if (value === undefined) return null
    return value === '-inf' ? Number.NEGATIVE_INFINITY : Number(value)
  }
  const integrated = read(/^\s+I:\s+(-?[\d.]+|-inf) LUFS/gm)
  const peak = read(/^\s+Peak:\s+(-?[\d.]+|-inf) dBFS/gm)
  if (integrated === null || peak === null) {
    throw new Error('ffmpeg の結果から音量を読み取れません')
  }
  return { integrated, peak }
}

/** 測った音量が目標に近づくように、次に試す上げ幅を決める。 */
export const nextGain = (
  gain: number,
  measured: number,
  target: number,
): number => Math.min(MAX_GAIN_DB, gain + target - measured)
