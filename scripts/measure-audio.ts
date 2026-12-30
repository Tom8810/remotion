/**
 * 動画の音だけを書き出して、数字で確かめる。
 *   - 全体の音量とピーク
 *   - 声と、同時に鳴るほかの音との差（声は音量 1 で置いてある前提）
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
import { compareWithVoice, findSilences } from './lib/audio-levels.ts'
import { requireVideoId } from './lib/composition.ts'
import { narrationDirectory } from './lib/narration-check.ts'
import { loadNarration, loadRecording } from './lib/narration-files.ts'
import { runMain } from './lib/run.ts'

const ROOT = join(import.meta.dirname, '..')
const USAGE = 'npm run measure -- <動画ID>'
/** これより差が小さいところは、声が聞き取れるかを人が聴いて確かめる。 */
const MIN_DIFFERENCE_DB = 3

const print = (text: string): boolean => process.stdout.write(`${text}\n`)

const compareVoices = async (
  videoId: string,
  mix: Float32Array,
): Promise<void> => {
  const narration = await loadNarration(ROOT, videoId)
  const recording = narration && loadRecording(ROOT, videoId)
  if (!narration || !recording) {
    print('\n声: なし')
    return
  }

  print('\n声の平均と、重なるほかの音のいちばん大きいところとの差')
  narration.lines.forEach(({ cut, from }) => {
    const file = `public/${narrationDirectory(videoId)}/${cut}.wav`
    const voice = readSamples(ROOT, file)
    const { differenceInDb, at } = compareWithVoice(
      mix,
      voice,
      from,
      SAMPLE_RATE,
    )
    const isClose = differenceInDb < MIN_DIFFERENCE_DB
    print(
      Number.isFinite(differenceInDb)
        ? `  ${cut}  ${differenceInDb.toFixed(1)} dB（${at.toFixed(1)} 秒）${isClose ? '  ← 聴いて確かめる' : ''}`
        : `  ${cut}  声だけ`,
    )
  })
}

await runMain(async () => {
  const videoId = requireVideoId(ROOT, process.argv[2], USAGE)
  const file = renderMix(ROOT, videoId)
  const { integrated, peak } = measureLoudness(ROOT, file)
  const mix = readSamples(ROOT, file)

  print(`測った音: ${file}`)
  print(`全体の音量: ${integrated} LUFS / ピーク: ${peak} dBFS`)
  await compareVoices(videoId, mix)

  const silences = findSilences(mix, SAMPLE_RATE)
  print(
    `\n何も聞こえない区間: ${silences.map(({ from, until }) => `${from}〜${until} 秒`).join('、') || 'なし'}`,
  )
})
