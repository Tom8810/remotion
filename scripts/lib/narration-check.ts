import { z } from 'zod'

import type {
  Narration,
  NarrationLine,
  Voice,
} from '../../src/assets/narration.ts'

/** ファイル名にもなるので、絵コンテのカット番号の形だけを許す。 */
const cutSchema = z
  .string()
  .regex(/^[A-Z]-\d+$/, 'カット番号は A-1 の形で書いてください')

const voiceSchema = z.object({
  speaker: z.string().trim().min(1),
  style: z.string().trim().min(1),
  speed: z.number().positive(),
})

const narrationSchema = z.object({
  voice: voiceSchema.nullable(),
  lines: z.array(
    z.object({
      cut: cutSchema,
      from: z.number().nonnegative(),
      until: z.number().nonnegative(),
      text: z.string(),
      reading: z
        .string()
        .refine((reading) => reading.trim() !== '', '読みが空です')
        .optional(),
    }),
  ),
})

/** 原稿の形を確かめる。誤りがあれば例外を投げる。 */
export const parseNarration = (value: unknown): Narration => {
  const result = narrationSchema.safeParse(value)
  if (!result.success) throw new Error(z.prettifyError(result.error))
  return result.data
}

/** 音声を作ったときの記録。原稿とのずれを見つけるために、音声と一緒に置く。 */
export const manifestSchema = z.object({
  voice: voiceSchema,
  lines: z.array(z.object({ cut: cutSchema, spoken: z.string() })),
})

export type Manifest = z.infer<typeof manifestSchema>

/** 記録に、音声ファイルから測った長さを足したもの。 */
export type Recording = {
  readonly voice: Voice
  readonly lines: readonly {
    readonly cut: string
    readonly spoken: string
    /** 音声ファイルがなければ null。 */
    readonly durationInSeconds: number | null
  }[]
}

/** 実際に読ませる文。 */
export const spokenText = ({ text, reading }: NarrationLine): string =>
  reading ?? text

export const narrationDirectory = (videoId: string): string =>
  `projects/${videoId}/narration`

/** 作られるファイル。public/ からの相対パス。 */
export const narrationFiles = (
  videoId: string,
  { lines }: Narration,
): readonly string[] => [
  ...lines.map(({ cut }) => `${narrationDirectory(videoId)}/${cut}.wav`),
  `${narrationDirectory(videoId)}/manifest.json`,
]

/** 原稿だけで分かる誤り。 */
export const findScriptProblems = ({ lines }: Narration): readonly string[] =>
  lines.flatMap((line, i) => {
    const previous = lines[i - 1]
    return [
      ...(line.until <= line.from
        ? [`${line.cut}: 終わりの限度が、始まりより前にある`]
        : []),
      ...(previous && line.from < previous.until
        ? [`${line.cut}: 前の文と時間が重なっている`]
        : []),
      ...(lines.findIndex(({ cut }) => cut === line.cut) !== i
        ? [`${line.cut}: カット番号が重複している`]
        : []),
      ...(line.text.trim() === '' ? [`${line.cut}: 原稿が空`] : []),
    ]
  })

const isSameVoice = (a: Voice | null, b: Voice): boolean =>
  a !== null &&
  a.speaker === b.speaker &&
  a.style === b.style &&
  a.speed === b.speed

const findLineProblem = (
  line: NarrationLine,
  { lines }: Recording,
): readonly string[] => {
  const made = lines.find(({ cut }) => cut === line.cut)
  if (!made || made.durationInSeconds === null) {
    return [`${line.cut}: 音声がない`]
  }
  if (made.spoken !== spokenText(line)) {
    return [`${line.cut}: 原稿を変えたあと、音声を作り直していない`]
  }

  const available = line.until - line.from
  const excess = made.durationInSeconds - available
  return excess > 0.001
    ? [
        `${line.cut}: 声が ${excess.toFixed(2)} 秒はみ出す（${made.durationInSeconds.toFixed(2)} 秒。枠は ${available.toFixed(2)} 秒）`,
      ]
    : []
}

/**
 * 原稿と音声の食い違いを、人が読める文の一覧で返す。問題がなければ空。
 * 声を決める前は音声を作れないので、原稿だけを確かめる。
 */
export const findNarrationProblems = (
  narration: Narration,
  recording: Recording | null,
): readonly string[] => {
  const scriptProblems = findScriptProblems(narration)
  if (recording === null) {
    return narration.voice === null
      ? scriptProblems
      : [...scriptProblems, '声を決めたあと、音声をまだ作っていない']
  }

  return [
    ...scriptProblems,
    ...(isSameVoice(narration.voice, recording.voice)
      ? []
      : ['声の設定を変えたあと、音声を作り直していない']),
    ...narration.lines.flatMap((line) => findLineProblem(line, recording)),
  ]
}
