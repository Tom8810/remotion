/**
 * 全作業で読まれる共通ファイルに、特定の動画の名前が混ざっていないかを確かめる。
 * 使い方: npm run check:context
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { findLeakedIds } from './lib/context-check.ts'
import { listDirectories, listFiles } from './lib/files.ts'

const ROOT = join(import.meta.dirname, '..')

/** 書き方の見本として、共通ファイルから名前を挙げてよい動画。 */
const SAMPLE_IDS = ['HelloWorld', 'PhysicsLecture', 'ProductPromo']

const listUnder = (directory: string): readonly string[] =>
  listFiles(join(ROOT, directory)).map((file) => `${directory}/${file}`)

const storyboardIds = listFiles(join(ROOT, 'storyboards'))
  .filter((file) => file.endsWith('.md'))
  .map((file) => file.replace(/\.md$/, ''))

const videoIds = [
  ...new Set([
    ...listDirectories(join(ROOT, 'src/compositions')),
    ...listDirectories(join(ROOT, 'sources/projects')),
    ...listDirectories(join(ROOT, 'public/projects')),
    ...storyboardIds,
  ]),
].filter((id) => !SAMPLE_IDS.includes(id))

// Root.tsx は全動画を登録する場所なので対象にしない。
const sharedPaths = [
  ...['CLAUDE.md', 'package.json'].filter((path) =>
    existsSync(join(ROOT, path)),
  ),
  ...listUnder('.claude/skills'),
  ...listUnder('src').filter(
    (path) => !path.startsWith('src/compositions/') && path !== 'src/Root.tsx',
  ),
  ...listUnder('scripts').filter(
    (path) =>
      !path.startsWith('scripts/projects/') && !path.endsWith('.test.ts'),
  ),
]

const problems = findLeakedIds(
  sharedPaths.map((path) => ({
    path,
    content: readFileSync(join(ROOT, path), 'utf8'),
  })),
  videoIds,
)

if (problems.length > 0) {
  process.stderr.write(
    `${problems.join('\n')}\n\n動画固有の内容は src/compositions/<動画ID>/（注意点は同じ場所の CLAUDE.md）か scripts/projects/<動画ID>/ に移してください。\n`,
  )
  process.exit(1)
}

process.stdout.write('共通ファイルの確認: 問題なし\n')
