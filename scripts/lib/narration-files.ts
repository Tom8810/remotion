import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

import type { Narration, Voice } from '../../src/assets/narration.ts'
import {
  type Manifest,
  manifestSchema,
  narrationDirectory,
  parseNarration,
  type Recording,
} from './narration-check.ts'
import { readWavDuration } from './wav.ts'

export type Clip = {
  readonly cut: string
  readonly spoken: string
  readonly wav: Buffer
}

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

/** 動画の原稿を読む。原稿のない動画では null。 */
export const loadNarration = async (
  root: string,
  videoId: string,
): Promise<Narration | null> => {
  const file = `src/compositions/${videoId}/narration.ts`
  const path = join(root, file)
  if (!existsSync(path)) return null

  const module: { narration?: unknown } = await import(pathToFileURL(path).href)
  try {
    return parseNarration(module.narration)
  } catch (error) {
    throw new Error(`${file} の書き方に誤りがあります\n${messageOf(error)}`, {
      cause: error,
    })
  }
}

const measure = (path: string): number | null => {
  if (!existsSync(path)) return null
  try {
    return readWavDuration(readFileSync(path))
  } catch (error) {
    throw new Error(`${path}: ${messageOf(error)}`, { cause: error })
  }
}

/** 作った音声の記録を読み、長さを音声ファイルから測る。まだ作っていなければ null。 */
export const loadRecording = (
  root: string,
  videoId: string,
): Recording | null => {
  const directory = join(root, 'public', narrationDirectory(videoId))
  const path = join(directory, 'manifest.json')
  if (!existsSync(path)) return null

  const { voice, lines } = manifestSchema.parse(
    JSON.parse(readFileSync(path, 'utf8')),
  )
  return {
    voice,
    lines: lines.map((line) => ({
      ...line,
      durationInSeconds: measure(join(directory, `${line.cut}.wav`)),
    })),
  }
}

/** next を target に置く。置けなければ、元の target に戻す。 */
const replaceDirectory = (
  target: string,
  next: string,
  backup: string,
): void => {
  const hasPrevious = existsSync(target)
  if (hasPrevious) renameSync(target, backup)
  try {
    renameSync(next, target)
  } catch (error) {
    if (hasPrevious) renameSync(backup, target)
    throw error
  }
}

/**
 * 音声と記録を保存する。前に作ったものは、フォルダごと置き換える。
 * 途中で失敗しても新旧が混ざらないよう、work/ に全部書いてから入れ替える。
 */
export const saveRecording = (
  root: string,
  videoId: string,
  voice: Voice,
  clips: readonly Clip[],
): void => {
  const target = join(root, 'public', narrationDirectory(videoId))
  const manifest: Manifest = {
    voice,
    lines: clips.map(({ cut, spoken }) => ({ cut, spoken })),
  }

  mkdirSync(join(root, 'work'), { recursive: true })
  mkdirSync(dirname(target), { recursive: true })
  const temporary = mkdtempSync(join(root, 'work', 'narration-'))
  try {
    const next = join(temporary, 'next')
    mkdirSync(next)
    clips.forEach(({ cut, wav }) =>
      writeFileSync(join(next, `${cut}.wav`), wav),
    )
    writeFileSync(
      join(next, 'manifest.json'),
      `${JSON.stringify(manifest, null, 2)}\n`,
    )
    replaceDirectory(target, next, join(temporary, 'previous'))
  } finally {
    // 元に戻すことにも失敗したときは、前の音声が残っているので消さない。
    if (existsSync(target) || !existsSync(join(temporary, 'previous'))) {
      rmSync(temporary, { recursive: true, force: true })
    }
  }
}
