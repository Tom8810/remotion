import { mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { type Loudness, parseLoudness } from './audio-levels.ts'
import { run, runRemotion } from './run.ts'

export const SAMPLE_RATE = 48000
/** -ac 1 だけだと、ステレオをまとめるときに 3 dB 大きくなる。最大値を 1 に抑えて防ぐ。 */
const MONO_FILTER = `aresample=${SAMPLE_RATE}:ochl=mono:rematrix_maxval=1`

/** 音だけを書き出す。戻り値は、リポジトリの直下からの相対パス。 */
export const renderMix = (root: string, videoId: string): string => {
  const file = `work/${videoId}/mix.wav`
  mkdirSync(join(root, 'work', videoId), { recursive: true })
  runRemotion(root, ['render', videoId, file, '--codec=wav'])
  return file
}

/** 音声ファイルを、1 チャンネルの数値の列として読む。 */
export const readSamples = (root: string, file: string): Float32Array => {
  const { stdout } = run(root, 'ffmpeg', [
    ...['-v', 'error', '-i', file, '-af', MONO_FILTER],
    ...['-f', 'f32le', '-'],
  ])
  // Buffer の先頭は 4 バイト境界とは限らないので、写してから読む。
  return new Float32Array(Uint8Array.from(stdout).buffer)
}

/** 音量を測る。filter を渡すと、かけたあとの音量になる。 */
export const measureLoudness = (
  root: string,
  file: string,
  filter?: string,
): Loudness => {
  const filters = [...(filter ? [filter] : []), 'ebur128=peak=true'].join(',')
  const { stderr } = run(root, 'ffmpeg', [
    ...['-hide_banner', '-nostats', '-i', file, '-vn'],
    ...['-af', filters, '-f', 'null', '-'],
  ])
  return parseLoudness(stderr)
}
