import type { Cut } from './storyboard.ts'

const DEFAULT_COUNT = 10

type Video = {
  readonly fps: number
  readonly durationInFrames: number
  readonly cuts: readonly Cut[]
}

export type ChosenFrame = {
  readonly frame: number
  /** そのフレームが入るカット。絵コンテにない時刻なら null。 */
  readonly cut: string | null
}

const middleOf = ({ from, until }: Cut, fps: number): number =>
  Math.floor(((from + until) / 2) * fps)

const spread = (durationInFrames: number): readonly number[] =>
  Array.from({ length: DEFAULT_COUNT }, (_, i) =>
    Math.floor(((i + 0.5) / DEFAULT_COUNT) * durationInFrames),
  )

const parseArgument = (
  value: string,
  { fps, cuts }: Video,
): readonly number[] => {
  if (/^\d+(\.\d+)?$/.test(value)) return [Math.round(Number(value) * fps)]

  const cut = cuts.find((candidate) => candidate.cut === value)
  if (!cut) {
    throw new Error(
      `カット番号でも秒でもありません: ${value}（カット: ${cuts.map((c) => c.cut).join('、') || 'なし'}）`,
    )
  }
  return [
    Math.round(cut.from * fps),
    middleOf(cut, fps),
    Math.round(cut.until * fps) - 1,
  ]
}

const chooseDefault = ({
  fps,
  durationInFrames,
  cuts,
}: Video): readonly number[] =>
  cuts.length > 0
    ? cuts.map((cut) => middleOf(cut, fps))
    : spread(durationInFrames)

/** 書き出すフレームを、カット番号と秒の指定から決める。 */
export const resolveFrames = (
  args: readonly string[],
  video: Video,
): readonly ChosenFrame[] => {
  const { fps, durationInFrames, cuts } = video
  const frames =
    args.length > 0
      ? args.flatMap((value) => parseArgument(value, video))
      : chooseDefault(video)

  const outside = frames.find((frame) => frame >= durationInFrames)
  if (outside !== undefined) {
    throw new Error(
      `${(outside / fps).toFixed(2)} 秒は、動画の長さ（${(durationInFrames / fps).toFixed(2)} 秒）を超えています`,
    )
  }
  return [...new Set(frames)]
    .sort((a, b) => a - b)
    .map((frame) => ({
      frame,
      cut:
        cuts.find(
          ({ from, until }) =>
            frame >= Math.round(from * fps) && frame < Math.round(until * fps),
        )?.cut ?? null,
    }))
}
