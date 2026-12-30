/**
 * 完成動画を out/ に書き出す。検査を通し、音量を配信向けにそろえる。
 * 使い方: npm run export -- <動画ID> [ファイル名]
 *   ファイル名を省くと out/<動画ID>.mp4。すでにあるファイルは上書きしない。
 */
import { constants, copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

import { assets as libraryAssets } from '../src/assets/library.ts'
import { measureLoudness, renderMix } from './lib/audio-files.ts'
import { nextGain } from './lib/audio-levels.ts'
import { findUsedFiles, loadVideoCatalog } from './lib/catalog.ts'
import { loadComposition, requireVideoId } from './lib/composition.ts'
import { listCredits } from './lib/credits.ts'
import { loadNarration } from './lib/narration-files.ts'
import { run, runMain, runRemotion } from './lib/run.ts'

const ROOT = join(import.meta.dirname, '..')
const USAGE = 'npm run export -- <動画ID> [ファイル名]'
/** YouTube などの一般的な目安。 */
const TARGET_LUFS = -14
const TOLERANCE_LU = 0.3
const MAX_ATTEMPTS = 5
/** これより小さければ、音のない動画とみなす。 */
const SILENT_LUFS = -69

const print = (text: string): boolean => process.stdout.write(`${text}\n`)

const outputPath = (videoId: string, name: string | undefined): string => {
  const file = name ?? videoId
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(file)) {
    throw new Error(
      `ファイル名は英数字とハイフンで、拡張子を付けずに書いてください: ${file}`,
    )
  }
  const path = `out/${file}.mp4`
  if (existsSync(join(ROOT, path))) {
    throw new Error(
      `${path} がすでにあります。上書きしないので、別のファイル名を付けてください（例: npm run export -- ${videoId} ${file}-2）`,
    )
  }
  return path
}

/** 音量を上げ、割れないように -2 dB で頭を抑える。 */
const loudnessFilter = (gain: number): string =>
  [
    `volume=${gain.toFixed(2)}dB`,
    'aresample=192000',
    'alimiter=limit=0.79:attack=3:release=60:level=disabled',
    'aresample=48000',
  ].join(',')

/** 頭を抑えるぶん音量が下がるので、測りながら上げ幅を決める。 */
const findFilter = (mix: string, original: number): string => {
  const search = (gain: number, attempt: number): string => {
    const filter = loudnessFilter(gain)
    const { integrated } = measureLoudness(ROOT, mix, filter)
    const isClose = Math.abs(integrated - TARGET_LUFS) <= TOLERANCE_LU
    return isClose || attempt >= MAX_ATTEMPTS
      ? filter
      : search(nextGain(gain, integrated, TARGET_LUFS), attempt + 1)
  }
  return search(nextGain(0, original, TARGET_LUFS), 1)
}

const combine = (video: string, mix: string, output: string): void => {
  const { integrated } = measureLoudness(ROOT, mix)
  const audio =
    integrated <= SILENT_LUFS
      ? ['-map', '0:v:0']
      : [
          ...['-i', mix, '-map', '0:v:0', '-map', '1:a:0'],
          ...['-af', findFilter(mix, integrated), '-c:a', 'aac', '-b:a', '256k'],
        ]
  run(ROOT, 'ffmpeg', [
    ...['-v', 'error', '-y', '-i', video, ...audio],
    ...['-c:v', 'copy', '-movflags', '+faststart', output],
  ])
}

const report = async (videoId: string, output: string): Promise<void> => {
  const probe = run(ROOT, 'ffprobe', [
    ...['-v', 'error', '-show_entries'],
    'stream=codec_name,width,height,nb_frames:format=duration,size',
    ...['-of', 'default=noprint_wrappers=1', output],
  ]).stdout.toString()
  print(`作成: ${output}\n${probe.trim()}`)
  if (/codec_name=aac/.test(probe)) {
    const { integrated, peak } = measureLoudness(ROOT, output)
    print(`音量: ${integrated} LUFS / ピーク: ${peak} dBFS`)
  }

  const narration = await loadNarration(ROOT, videoId)
  const credits = listCredits(
    findUsedFiles(join(ROOT, 'src/compositions', videoId)),
    [...libraryAssets, ...(await loadVideoCatalog(ROOT, videoId))],
    narration?.voice ?? null,
  )
  print(
    `\n概要欄に書くクレジット: ${credits.length > 0 ? `\n${credits.join('\n')}` : 'なし'}`,
  )
}

await runMain(async () => {
  const videoId = requireVideoId(ROOT, process.argv[2], USAGE)
  const output = outputPath(videoId, process.argv[3])
  const { durationInFrames, fps } = loadComposition(ROOT, videoId)

  print('検査しています')
  run(ROOT, 'npm', ['run', 'check'])

  print(`書き出しています（${(durationInFrames / fps).toFixed(1)} 秒の動画）`)
  const video = `work/${videoId}/video-only.mp4`
  mkdirSync(join(ROOT, 'work', videoId), { recursive: true })
  runRemotion(ROOT, ['render', videoId, video, '--muted', '--crf=16'])
  const mix = renderMix(ROOT, videoId)

  // 途中で止まっても out/ に壊れたファイルを残さないよう、work/ で作ってから写す。
  const finished = `work/${videoId}/finished.mp4`
  combine(video, mix, finished)
  mkdirSync(join(ROOT, 'out'), { recursive: true })
  copyFileSync(join(ROOT, finished), join(ROOT, output), constants.COPYFILE_EXCL)
  await report(videoId, output)
})
