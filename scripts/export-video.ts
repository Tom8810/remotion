/**
 * 完成動画を out/ に書き出す。検査を通し、音量を配信向けにそろえる。
 * 使い方: npm run export -- <動画ID> [ファイル名]
 *   ファイル名を省くと out/<動画ID>.mp4。すでにあるファイルは上書きしない。
 */
import { copyFileSync, existsSync, linkSync, mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

import { assets as libraryAssets } from '../src/assets/library.ts'
import { measureLoudness, readSamples, renderMix } from './lib/audio-files.ts'
import { LOUDNESS_TOLERANCE_LU, searchGain } from './lib/audio-levels.ts'
import { findUsedFiles, loadVideoCatalog } from './lib/catalog.ts'
import { loadComposition, requireVideoId } from './lib/composition.ts'
import { listCredits } from './lib/credits.ts'
import { loadNarration } from './lib/narration-files.ts'
import { run, runMain, runRemotion } from './lib/run.ts'
import { findVoices, isVoiceMissing } from './lib/voice-check.ts'

const ROOT = join(import.meta.dirname, '..')
const USAGE = 'npm run export -- <動画ID> [ファイル名]'
/** YouTube などの一般的な目安。 */
const TARGET_LUFS = -14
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

/** 声が欠けた動画を、完成品として出さない。 */
const requireVoices = async (videoId: string, mix: string): Promise<void> => {
  const samples = readSamples(ROOT, mix)
  const missing = (await findVoices(ROOT, videoId, samples)).filter(
    isVoiceMissing,
  )
  if (missing.length > 0) {
    throw new Error(
      `声が入っていないか、欠けています: ${missing.map(({ cut }) => cut).join('、')}\n<Soundtrack /> を置いたか、声の時刻と長さと音量（1）を確かめてください。`,
    )
  }
}

/** 音量をそろえた音を映像と合わせる。戻り値は、人に伝える音の結果。 */
const combine = (video: string, mix: string, output: string): string => {
  const { integrated } = measureLoudness(ROOT, mix)
  const isSilent = integrated <= SILENT_LUFS
  const { gain } = isSilent
    ? { gain: 0 }
    : searchGain(
        (candidate) =>
          measureLoudness(ROOT, mix, loudnessFilter(candidate)).integrated,
        integrated,
        TARGET_LUFS,
      )
  const audio = isSilent
    ? ['-map', '0:v:0']
    : [
        ...['-i', mix, '-map', '0:v:0', '-map', '1:a:0'],
        ...['-af', loudnessFilter(gain), '-c:a', 'aac', '-b:a', '256k'],
      ]
  run(ROOT, 'ffmpeg', [
    ...['-v', 'error', '-y', '-i', video, ...audio],
    ...['-c:v', 'copy', '-movflags', '+faststart', output],
  ])
  if (isSilent) return '音: なし（音のない動画として書き出した）'

  const result = measureLoudness(ROOT, output)
  const isOff =
    Math.abs(result.integrated - TARGET_LUFS) > LOUDNESS_TOLERANCE_LU * 2
  return `音量: ${result.integrated} LUFS / ピーク: ${result.peak} dBFS${isOff ? `\n注意: 目標の ${TARGET_LUFS} LUFS に届いていません。元の音が小さすぎるか、短い大きな音に偏っています。` : ''}`
}

const describeVideo = (file: string): string =>
  run(ROOT, 'ffprobe', [
    ...['-v', 'error', '-show_entries'],
    'stream=codec_name,width,height,nb_frames:format=duration,size',
    ...['-of', 'default=noprint_wrappers=1', file],
  ])
    .stdout.toString()
    .trim()

const describeCredits = async (videoId: string): Promise<string> => {
  const narration = await loadNarration(ROOT, videoId)
  const credits = listCredits(
    findUsedFiles(join(ROOT, 'src/compositions', videoId)),
    [...libraryAssets, ...(await loadVideoCatalog(ROOT, videoId))],
    narration?.voice ?? null,
  )
  return `概要欄に書くクレジット: ${credits.length > 0 ? `\n${credits.join('\n')}` : 'なし'}`
}

/** 途中で止まっても壊れたファイルが完成品の名前で残らないよう、写し終えてから名前を付ける。 */
const publish = (finished: string, output: string): void => {
  mkdirSync(join(ROOT, 'out'), { recursive: true })
  const temporary = join(ROOT, `${output}.part`)
  copyFileSync(join(ROOT, finished), temporary)
  try {
    // すでに同じ名前があれば失敗するので、上書きにならない。
    linkSync(temporary, join(ROOT, output))
  } finally {
    rmSync(temporary)
  }
}

await runMain(async () => {
  const args = process.argv.slice(2)
  const videoId = requireVideoId(ROOT, args, USAGE, 2)
  const output = outputPath(videoId, args[1])
  const { durationInFrames, fps } = loadComposition(ROOT, videoId)

  print('検査しています')
  run(ROOT, 'npm', ['run', 'check'])

  // 音は速く書き出せるので、時間のかかる映像より先に確かめる。
  print(`書き出しています（${(durationInFrames / fps).toFixed(1)} 秒の動画）`)
  const mix = renderMix(ROOT, videoId)
  await requireVoices(videoId, mix)
  const video = `work/${videoId}/video-only.mp4`
  runRemotion(ROOT, ['render', videoId, video, '--muted', '--crf=16'])

  const finished = `work/${videoId}/finished.mp4`
  const sound = combine(video, mix, finished)
  const summary = `${describeVideo(finished)}\n${sound}\n\n${await describeCredits(videoId)}`
  publish(finished, output)
  print(`作成: ${output}\n${summary}`)
})
