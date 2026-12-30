import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import type { Asset } from '../../src/assets/types.ts'
import { listFiles } from './files.ts'
import { findStaticFiles } from './static-files.ts'

/** 動画だけの素材カタログを読む。なければ空。 */
export const loadVideoCatalog = async (
  root: string,
  videoId: string,
): Promise<readonly Asset[]> => {
  const file = `src/compositions/${videoId}/assets.ts`
  const path = join(root, file)
  if (!existsSync(path)) return []

  const module: { assets?: readonly Asset[] } = await import(
    pathToFileURL(path).href
  )
  if (!Array.isArray(module.assets)) {
    throw new Error(`${file} は assets という配列を export してください`)
  }
  return module.assets
}

/** ディレクトリ以下のコードが staticFile() で使っている素材。 */
export const findUsedFiles = (directory: string): readonly string[] =>
  listFiles(directory)
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .flatMap((file) =>
      findStaticFiles(readFileSync(join(directory, file), 'utf8')),
    )
