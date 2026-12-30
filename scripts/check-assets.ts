/**
 * コードとカタログが参照する素材が、実際に置かれているかを確かめる。
 * 使い方: npm run check:assets
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { assets as libraryAssets } from '../src/assets/library.ts'
import type { Asset } from '../src/assets/types.ts'
import { findAssetProblems } from './lib/asset-check.ts'
import { listDirectories, listFiles } from './lib/files.ts'
import { narrationFiles } from './lib/narration-check.ts'
import { loadNarration } from './lib/narration-files.ts'
import { findStaticFiles } from './lib/static-files.ts'

const ROOT = join(import.meta.dirname, '..')
const SOURCE_DIR = join(ROOT, 'src')
const COMPOSITIONS_DIR = join(SOURCE_DIR, 'compositions')

const loadCatalog = async (id: string): Promise<readonly Asset[]> => {
  const path = join(COMPOSITIONS_DIR, id, 'assets.ts')
  if (!existsSync(path)) return []

  const module: { assets?: readonly Asset[] } = await import(
    pathToFileURL(path).href
  )
  if (!Array.isArray(module.assets)) {
    throw new Error(
      `src/compositions/${id}/assets.ts は assets という配列を export してください`,
    )
  }
  return module.assets
}

const videoIds = listDirectories(COMPOSITIONS_DIR)
const videoCatalogs = await Promise.all(videoIds.map(loadCatalog))
const generatedNarrations = await Promise.all(
  videoIds.map(async (id) => {
    const narration = await loadNarration(ROOT, id)
    return narration ? narrationFiles(id, narration) : []
  }),
)

const referenced = listFiles(SOURCE_DIR)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .flatMap((file) =>
    findStaticFiles(readFileSync(join(SOURCE_DIR, file), 'utf8')),
  )

const problems = findAssetProblems({
  referenced,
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
