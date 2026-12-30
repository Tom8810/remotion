/**
 * コードとカタログが参照する素材が、実際に置かれているかを確かめる。
 * 使い方: npm run check:assets
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

import type { ExternalAsset } from '../src/assets/external.ts'
import { externalAssets } from '../src/assets/external.ts'
import { findAssetProblems } from './lib/asset-check.ts'
import { findStaticFiles } from './lib/static-files.ts'

const ROOT = join(import.meta.dirname, '..')

/** ディレクトリ以下のファイルを、隠しファイルを除いて相対パスで返す。 */
const listFiles = (directory: string): readonly string[] => {
  if (!existsSync(directory)) return []

  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(directory, join(entry.parentPath, entry.name)))
    .map((path) => path.split(sep).join('/'))
}

const assets: readonly ExternalAsset[] = Object.values(externalAssets)

const SOURCE_DIR = join(ROOT, 'src')

const referenced = listFiles(SOURCE_DIR)
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .flatMap((file) =>
    findStaticFiles(readFileSync(join(SOURCE_DIR, file), 'utf8')),
  )

const problems = findAssetProblems({
  required: [...new Set(referenced)],
  catalogued: assets.map(({ file }) => `external/${file}`),
  originals: assets.map(({ original }) => original),
  publicFiles: listFiles(join(ROOT, 'public')),
  originalFiles: listFiles(join(ROOT, 'sources/external')),
})

if (problems.length > 0) {
  process.stderr.write(
    `${problems.join('\n')}\n\n外部素材は src/assets/external.ts の sourceUrl から集め直してください。\n`,
  )
  process.exit(1)
}

process.stdout.write('素材の確認: 問題なし\n')
