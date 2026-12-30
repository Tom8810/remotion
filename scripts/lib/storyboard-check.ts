import type { Narration, NarrationLine } from '../../src/assets/narration.ts'
import {
  findElements,
  type JsxElementInfo,
  readFrames,
  readStaticFile,
} from './jsx.ts'
import { narrationDirectory } from './narration-check.ts'
import type { Cut, Storyboard, StoryboardLine } from './storyboard.ts'

type Input = {
  readonly videoId: string
  readonly fps: number
  readonly durationInFrames: number
  readonly storyboard: Storyboard | null
  readonly narration: Narration
  /** Soundtrack.tsx のコード。まだなければ null。 */
  readonly soundtrack: string | null
}

const compareLine = (
  line: NarrationLine,
  planned: StoryboardLine | undefined,
): readonly string[] => {
  if (!planned) {
    return [`${line.cut}: 原稿にあるが、絵コンテの「ナレーション」にない`]
  }
  return [
    ...(line.text === planned.text
      ? []
      : [
          `${line.cut}: 原稿が絵コンテと違う（絵コンテ「${planned.text}」、原稿「${line.text}」）`,
        ]),
    ...(line.from === planned.from && line.until === planned.until
      ? []
      : [
          `${line.cut}: 時刻が絵コンテと違う（絵コンテ ${planned.from}〜${planned.until}、原稿 ${line.from}〜${line.until}）`,
        ]),
  ]
}

const compareCut = (
  { cut, from, until }: NarrationLine,
  cuts: readonly Cut[],
): readonly string[] => {
  const range = cuts.find((candidate) => candidate.cut === cut)
  if (!range) return [`${cut}: 絵コンテの「カット」にない`]
  return from < range.from || until > range.until
    ? [
        `${cut}: 声の枠（${from}〜${until}）が、カットの時間（${range.from}〜${range.until}）からはみ出す`,
      ]
    : []
}

const comparePlacement = (
  { cut, from }: NarrationLine,
  { videoId, fps }: Input,
  elements: readonly JsxElementInfo[],
): readonly string[] => {
  const file = `${narrationDirectory(videoId)}/${cut}.wav`
  const placed = elements.filter(
    ({ attributes }) => readStaticFile(attributes.src) === file,
  )
  if (placed.length === 0) return [`${cut}: 声を Soundtrack.tsx に置いていない`]
  if (placed.length > 1) {
    return [`${cut}: 声を Soundtrack.tsx に ${placed.length} 回置いている`]
  }

  const [{ attributes, hasSpread, ancestors }] = placed
  // 外側の要素に時刻があると、ここの from だけでは鳴る時刻が決まらない。
  if (hasSpread || ancestors.some((name) => /Sequence|Series/.test(name))) {
    return [
      `${cut}: 声の時刻を読み取れない（<Audio> は <Sequence> の外に置き、from を直接書く）`,
    ]
  }
  const frame = 'from' in attributes ? readFrames(attributes.from, fps) : 0
  if (frame === null) {
    return [
      `${cut}: Soundtrack.tsx の from を読み取れない（${from} * fps の形で書く）`,
    ]
  }
  return Math.abs(frame - from * fps) < 0.5
    ? []
    : [
        `${cut}: 声を置いた時刻が原稿と違う（Soundtrack.tsx ${(frame / fps).toFixed(2)} 秒、原稿 ${from.toFixed(2)} 秒）`,
      ]
}

/** 原稿から消した行の声が、置いたままになっていないか。 */
const findLeftovers = (
  { videoId, narration }: Input,
  elements: readonly JsxElementInfo[],
): readonly string[] => {
  const directory = `${narrationDirectory(videoId)}/`
  const expected = narration.lines.map(({ cut }) => `${directory}${cut}.wav`)
  return elements
    .map(({ attributes }) => readStaticFile(attributes.src))
    .filter((file) => file?.startsWith(directory) && !expected.includes(file))
    .map((file) => `原稿にない声を Soundtrack.tsx に置いている: ${file}`)
}

const compareDuration = (
  cuts: readonly Cut[],
  { fps, durationInFrames }: Input,
): readonly string[] => {
  const planned = Math.max(...cuts.map(({ until }) => until))
  return Math.abs(planned * fps - durationInFrames) < 0.5
    ? []
    : [
        `絵コンテの最後（${planned} 秒）と、src/Root.tsx の尺（${durationInFrames / fps} 秒）が違う`,
      ]
}

/**
 * 絵コンテ、原稿（narration.ts）、音の配置（Soundtrack.tsx）のずれを、
 * 人が読める文の一覧で返す。問題がなければ空。
 */
export const findStoryboardProblems = (input: Input): readonly string[] => {
  const { videoId, storyboard, narration, soundtrack } = input
  if (!storyboard) return [`絵コンテがない: storyboards/${videoId}.md`]

  const { cuts, narration: planned } = storyboard
  if (!planned) return ['絵コンテに「ナレーション」の章がない']

  const elements =
    soundtrack === null || narration.voice === null
      ? null
      : findElements(soundtrack, 'Audio')
  const unwritten = planned.filter(
    ({ cut }) => !narration.lines.some((line) => line.cut === cut),
  )
  return [
    ...compareDuration(cuts, input),
    ...narration.lines.flatMap((line) => [
      ...compareLine(
        line,
        planned.find(({ cut }) => cut === line.cut),
      ),
      ...compareCut(line, cuts),
      ...(elements ? comparePlacement(line, input, elements) : []),
    ]),
    ...(elements ? findLeftovers(input, elements) : []),
    ...unwritten.map(
      ({ cut }) => `${cut}: 絵コンテの「ナレーション」にあるが、原稿にない`,
    ),
  ]
}
