/**
 * 動画の音だけを書き出して、数字で確かめる。
 *   - 全体の音量とピーク
 *   - 声が入っているかと、同時に鳴るほかの音との差（声は音量 1 で置く決まり）
 *   - 何も聞こえない区間
 * 使い方: npm run measure -- <動画ID>
 */
import { join } from 'node:path'

import {
  measureLoudness,
  readSamples,
  renderMix,
  SAMPLE_RATE,
} from './lib/audio-files.ts'
import { findSilences } from './lib/audio-levels.ts'
import { requireVideoId } from './lib/composition.ts'
import { runMain } from './lib/run.ts'
import {
  findVoices,
  isVoiceMissing,
  type VoiceInMix,
} from './lib/voice-check.ts'

const ROOT = join(import.meta.dirname, '..')
const USAGE = 'npm run measure -- <動画ID>'
/** これより差が小さいところは、声が聞き取れるかを人が聴いて確かめる。 */
const MIN_DIFFERENCE_DB = 3

const print = (text: string): boolean => process.stdout.write(`${text}\n`)

const describeVoice = (voice: VoiceInMix): string => {
  const { cut, differenceInDb, at } = voice
  if (isVoiceMissing(voice)) {
    return `  ${cut}  声が入っていないか、欠けている（置いた時刻、長さ、音量を確かめる）`
  }
  if (!Number.isFinite(differenceInDb)) return `  ${cut}  声だけ`
  const note = differenceInDb < MIN_DIFFERENCE_DB ? '  ← 聴いて確かめる' : ''
  return `  ${cut}  ${differenceInDb.toFixed(1)} dB（${at.toFixed(1)} 秒）${note}`
}

await runMain(async () => {
  const videoId = requireVideoId(ROOT, process.argv.slice(2), USAGE)
  const file = renderMix(ROOT, videoId)
  const { integrated, peak } = measureLoudness(ROOT, file)
  const mix = readSamples(ROOT, file)
  const voices = await findVoices(ROOT, videoId, mix)
  const silences = findSilences(mix, SAMPLE_RATE)

  print(`測った音: ${file}`)
  print(`全体の音量: ${integrated} LUFS / ピーク: ${peak} dBFS`)
  print(
    voices.length > 0
      ? `\n声の平均と、重なるほかの音のいちばん大きいところとの差\n${voices.map(describeVoice).join('\n')}`
      : '\n声: なし',
  )
  print(
    `\n何も聞こえない区間: ${silences.map(({ from, until }) => `${from}〜${until} 秒`).join('、') || 'なし'}`,
  )
})
