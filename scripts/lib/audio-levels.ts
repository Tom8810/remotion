const WINDOW_SECONDS = 0.1
/** 声との差は、一瞬の音に振り回されないよう、この数だけ平均して比べる（0.3 秒）。 */
const COMPARED_WINDOWS = 3
const SILENCE_DB = -50
const MIN_SILENCE_SECONDS = 0.5
const MAX_GAIN_DB = 20
const MIN_PROGRESS_LU = 0.1
/** 目標の音量との差が、これ以下ならよい。 */
export const LOUDNESS_TOLERANCE_LU = 0.3

export type Loudness = {
  /** 全体の音量（LUFS）。 */
  readonly integrated: number
  /** いちばん大きい瞬間（dBFS）。 */
  readonly peak: number
}

export type VoiceComparison = {
  /** 完成した音に、声がどれだけの大きさで入っているか。1 ならそのまま、0 なら入っていない。 */
  readonly gain: number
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

const dot = (a: Float32Array, b: Float32Array): number =>
  a.reduce((sum, value, i) => sum + value * (b[i] ?? 0), 0)

const compareAt = (
  mix: Float32Array,
  voice: Float32Array,
  voiceStart: number,
  rate: number,
): VoiceComparison => {
  const start = Math.round(voiceStart * rate)
  const range = mix.subarray(start, start + voice.length)
  const others = smooth(
    measurePowers(
      voice.map((value, i) => (range[i] ?? 0) - value),
      rate,
    ),
  )
  const voicePowers = measurePowers(voice, rate)
  const threshold = Math.max(...voicePowers) / 10
  const loudest = Math.max(...others)

  return {
    gain: dot(voice, range) / dot(voice, voice),
    differenceInDb: toDb(
      average(voicePowers.filter((power) => power > threshold)) / loudest,
    ),
    at: voiceStart + others.indexOf(loudest) * WINDOW_SECONDS,
  }
}

/**
 * 声の平均の大きさと、声のあいだに鳴るほかの音のいちばん大きいところを比べる。
 * 完成した音から声の波形を引いた残りを、ほかの音とみなす。声の平均には、間を含めない。
 *
 * 数ミリ秒でもずれると声を引き切れない。フレームに丸めて置かれることがあるので、
 * 近くのフレームも試し、声がいちばんよく重なる位置を使う。
 */
export const compareWithVoice = (
  mix: Float32Array,
  voice: Float32Array,
  voiceStart: number,
  rate: number,
  fps: number,
): VoiceComparison => {
  if (!voice.some((value) => value !== 0)) {
    throw new Error('声のファイルが無音です')
  }
  const frame = voiceStart * fps
  return [voiceStart, Math.floor(frame) / fps, Math.ceil(frame) / fps]
    .map((start) => compareAt(mix, voice, start, rate))
    .reduce((best, next) => (next.gain > best.gain ? next : best))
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

type GainResult = { readonly gain: number; readonly integrated: number }

/**
 * 目標の音量にいちばん近づく上げ幅を探す。
 * 頭を抑えるぶん、上げた量ほどは大きくならないので、測りながら決める。
 * 上げても近づかなくなったら、音をつぶしすぎないように打ち切る。
 */
export const searchGain = (
  measure: (gain: number) => number,
  original: number,
  target: number,
): GainResult => {
  const attempt = (gain: number, best: GainResult | null): GainResult => {
    const current = { gain, integrated: measure(gain) }
    const distance = Math.abs(current.integrated - target)
    if (best && Math.abs(best.integrated - target) - distance < MIN_PROGRESS_LU) {
      return best
    }
    const next = Math.min(MAX_GAIN_DB, gain + target - current.integrated)
    return distance <= LOUDNESS_TOLERANCE_LU || next === gain
      ? current
      : attempt(next, current)
  }
  return attempt(Math.min(MAX_GAIN_DB, target - original), null)
}
