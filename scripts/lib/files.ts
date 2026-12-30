import { existsSync, readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const isVisible = (name: string): boolean => !name.startsWith('.')

/** ディレクトリ以下のファイルを、隠しファイルを除いて相対パスで返す。 */
export const listFiles = (directory: string): readonly string[] => {
  if (!existsSync(directory)) return []

  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && isVisible(entry.name))
    .map((entry) => relative(directory, join(entry.parentPath, entry.name)))
    .map((path) => path.split(sep).join('/'))
}

/** 直下のディレクトリ名を返す。 */
export const listDirectories = (directory: string): readonly string[] => {
  if (!existsSync(directory)) return []

  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && isVisible(entry.name))
    .map((entry) => entry.name)
}
