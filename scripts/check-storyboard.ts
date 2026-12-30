/**
 * 絵コンテ、原稿、音の配置で、文言と時刻がそろっているかを確かめる。
 * 原稿（narration.ts）のない動画は対象にしない。
 * 使い方: npm run check:storyboard
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { loadComposition } from './lib/composition.ts'
import { listDirectories } from './lib/files.ts'
import { loadNarration } from './lib/narration-files.ts'
import { loadStoryboard } from './lib/storyboard.ts'
import { findStoryboardProblems } from './lib/storyboard-check.ts'

const ROOT = join(import.meta.dirname, '..')

const checkVideo = async (videoId: string): Promise<readonly string[]> => {
  const narration = await loadNarration(ROOT, videoId)
  if (!narration) return []

  const soundtrack = join(ROOT, 'src/compositions', videoId, 'Soundtrack.tsx')
  return findStoryboardProblems({
    videoId,
    fps: loadComposition(ROOT, videoId).fps,
    storyboard: loadStoryboard(ROOT, videoId),
    narration,
    soundtrack: existsSync(soundtrack)
      ? readFileSync(soundtrack, 'utf8')
      : null,
  }).map((problem) => `${videoId} ${problem}`)
}

const main = async (): Promise<void> => {
  const videoIds = listDirectories(join(ROOT, 'src/compositions'))
  const problems = (await Promise.all(videoIds.map(checkVideo))).flat()
  if (problems.length > 0) {
    throw new Error(
      `${problems.join('\n')}\n\n絵コンテ（storyboards/<動画ID>.md）を正として、narration.ts と Soundtrack.tsx を直してください。`,
    )
  }
  process.stdout.write('絵コンテとの照合: 問題なし\n')
}

try {
  await main()
} catch (error) {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  )
  process.exit(1)
}
