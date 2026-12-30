/**
 * コードとカタログが参照する素材が、実際に置かれているかを確かめる。
 * 使い方: npm run check:assets
 */
import { join } from 'node:path'

import { assets as libraryAssets } from '../src/assets/library.ts'
import { findAssetProblems } from './lib/asset-check.ts'
import { findUsedFiles, loadVideoCatalog } from './lib/catalog.ts'
import { listDirectories, listFiles } from './lib/files.ts'
import { narrationFiles } from './lib/narration-check.ts'
import { loadNarration } from './lib/narration-files.ts'

const ROOT = join(import.meta.dirname, '..')
const COMPOSITIONS_DIR = join(ROOT, 'src/compositions')

const videoIds = listDirectories(COMPOSITIONS_DIR)
const videoCatalogs = await Promise.all(
  videoIds.map((id) => loadVideoCatalog(ROOT, id)),
)
const generatedNarrations = await Promise.all(
  videoIds.map(async (id) => {
    const narration = await loadNarration(ROOT, id)
    return narration ? narrationFiles(id, narration) : []
  }),
)

const problems = findAssetProblems({
  referenced: findUsedFiles(join(ROOT, 'src')),
  catalog: [...libraryAssets, ...videoCatalogs.flat()],
  scopes: ['library/', ...videoIds.map((id) => `projects/${id}/`)],
  generated: generatedNarrations.flat(),
  publicFiles: listFiles(join(ROOT, 'public')),
  sourceFiles: listFiles(join(ROOT, 'sources')),
})

if (problems.length > 0) {
  process.stderr.write(
    `${problems.join('\n')}\n\nカタログは src/assets/library.ts（共有）と src/compositions/<動画ID>/assets.ts（動画ごと）です。外部素材は origin.url から集め直せます。\n`,
  )
  process.exit(1)
}

process.stdout.write('素材の確認: 問題なし\n')
