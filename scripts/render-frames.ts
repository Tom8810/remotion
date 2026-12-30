/**
 * 選んだ時刻のコマを書き出し、1 枚の画像に並べる。
 * 使い方: npm run frames -- <動画ID> [カット番号か秒 ...]
 *   指定なし      各カットの真ん中
 *   B-3 C-1       カットの最初、真ん中、最後
 *   11.5 12.5     その時刻
 *
 * 出力先は work/<動画ID>/frames.png（一覧）と work/<動画ID>/frames/（1 枚ずつ）。
 */
import { mkdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'

import { loadComposition, requireVideoId } from './lib/composition.ts'
import { resolveFrames } from './lib/frame-times.ts'
import { run, runMain, runRemotion } from './lib/run.ts'
import { loadStoryboard } from './lib/storyboard.ts'

const ROOT = join(import.meta.dirname, '..')
const USAGE = 'npm run frames -- <動画ID> [カット番号か秒 ...]'
const MAX_COLUMNS = 5
const PORTRAIT_WIDTH = 360
const LANDSCAPE_WIDTH = 640

await runMain(async () => {
  const args = process.argv.slice(2)
  const videoId = requireVideoId(ROOT, args, USAGE, Number.POSITIVE_INFINITY)
  const video = loadComposition(ROOT, videoId)
  const cuts = loadStoryboard(ROOT, videoId)?.cuts ?? []
  const chosen = resolveFrames(args.slice(1), { ...video, cuts })

  // 前のコマが混ざらないよう、このスクリプトが作ったフォルダだけを空にする。
  const directory = `work/${videoId}/frames`
  rmSync(join(ROOT, directory), { recursive: true, force: true })
  mkdirSync(join(ROOT, directory), { recursive: true })
  runRemotion(ROOT, [
    ...['render', videoId, directory, '--sequence', '--image-format=png'],
    `--frames=${chosen.map(({ frame }) => frame).join(',')}`,
  ])

  const columns = Math.min(MAX_COLUMNS, chosen.length)
  const rows = Math.ceil(chosen.length / columns)
  const width =
    video.height > video.width ? PORTRAIT_WIDTH : LANDSCAPE_WIDTH
  const sheet = `work/${videoId}/frames.png`
  run(ROOT, 'ffmpeg', [
    ...['-v', 'error', '-y', '-pattern_type', 'glob'],
    ...['-i', `${directory}/*.png`, '-frames:v', '1'],
    ...['-vf', `scale=${width}:-2,tile=${columns}x${rows}:padding=8`],
    sheet,
  ])

  const list = chosen.map(
    ({ frame, cut }) =>
      `${(frame / video.fps).toFixed(2)} 秒${cut ? `（${cut}）` : ''}`,
  )
  process.stdout.write(
    `作成: ${sheet}\n左上から右へ ${columns} 枚ずつ: ${list.join('、')}\n`,
  )
})
