import type { Voice } from '../../src/assets/narration.ts'
import type { Asset } from '../../src/assets/types.ts'

/** 投稿の概要欄に書くクレジット。 */
export const listCredits = (
  usedFiles: readonly string[],
  catalog: readonly Asset[],
  voice: Voice | null,
): readonly string[] => {
  const credits = catalog
    .filter(({ file }) => usedFiles.includes(file))
    .flatMap(({ origin }) =>
      origin.type === 'external' && origin.credit ? [origin.credit] : [],
    )
  return [
    ...new Set([...(voice ? [`VOICEVOX:${voice.speaker}`] : []), ...credits]),
  ]
}
