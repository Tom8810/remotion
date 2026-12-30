import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { listDirectories } from './files.ts'
import { findElements, readFrames, readText } from './jsx.ts'

export type CompositionInfo = {
  readonly fps: number
  readonly durationInFrames: number
  readonly width: number
  readonly height: number
}

/** src/Root.tsx のコードから、動画の設定を読む。 */
export const parseComposition = (
  rootSource: string,
  videoId: string,
): CompositionInfo => {
  const element = findElements(rootSource, 'Composition').find(
    ({ attributes }) => readText(attributes.id) === videoId,
  )
  if (!element) {
    throw new Error(`src/Root.tsx に登録されていません: ${videoId}`)
  }

  const read = (name: keyof CompositionInfo): number => {
    // <Composition> には fps の変数がないので、数字だけの式を許す。
    const value = readFrames(element.attributes[name], Number.NaN)
    if (value === null || !(value > 0)) {
      throw new Error(
        `src/Root.tsx の ${videoId} の ${name} は、数字で直接書いてください`,
      )
    }
    return value
  }
  return {
    fps: read('fps'),
    durationInFrames: read('durationInFrames'),
    width: read('width'),
    height: read('height'),
  }
}

/** 1 つ目の引数が、実在する動画の ID かを確かめる。引数が多すぎるときも止める。 */
export const requireVideoId = (
  root: string,
  args: readonly string[],
  usage: string,
  maxArguments = 1,
): string => {
  const [value] = args
  if (!value || args.length > maxArguments) throw new Error(`使い方: ${usage}`)
  const videoIds = listDirectories(join(root, 'src/compositions'))
  if (!videoIds.includes(value)) {
    throw new Error(
      `動画が見つかりません: ${value}（ある動画: ${videoIds.join('、') || 'なし'}）`,
    )
  }
  return value
}

export const loadComposition = (
  root: string,
  videoId: string,
): CompositionInfo =>
  parseComposition(readFileSync(join(root, 'src/Root.tsx'), 'utf8'), videoId)
