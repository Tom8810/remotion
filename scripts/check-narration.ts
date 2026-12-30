/**
 * ナレーションの声が、原稿と合っていて、カットの長さに収まるかを確かめる。
 * まだ声を作っていない動画では、原稿の時刻だけを確かめる。
 * 使い方: npm run check:narration
 */
import { join } from 'node:path'

import { listDirectories } from './lib/files.ts'
import { findNarrationProblems } from './lib/narration-check.ts'
import { loadNarration, loadRecording } from './lib/narration-files.ts'

const ROOT = join(import.meta.dirname, '..')

const checkVideo = async (videoId: string): Promise<readonly string[]> => {
  const narration = await loadNarration(ROOT, videoId)
  if (!narration) return []
  return findNarrationProblems(narration, loadRecording(ROOT, videoId)).map(
    (problem) => `${videoId} ${problem}`,
  )
}

const videoIds = listDirectories(join(ROOT, 'src/compositions'))
const problems = (await Promise.all(videoIds.map(checkVideo))).flat()

if (problems.length > 0) {
  process.stderr.write(
    `${problems.join('\n')}\n\n原稿は src/compositions/<動画ID>/narration.ts です。直したら npm run narration -- <動画ID> で作り直してください。\n`,
  )
  process.exit(1)
}

process.stdout.write('ナレーションの確認: 問題なし\n')
