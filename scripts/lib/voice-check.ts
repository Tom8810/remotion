import { join } from 'node:path'

import { readSamples, SAMPLE_RATE } from './audio-files.ts'
import { compareWithVoice, type VoiceComparison } from './audio-levels.ts'
import { loadComposition } from './composition.ts'
import { narrationDirectory } from './narration-check.ts'
import { loadNarration } from './narration-files.ts'

export type VoiceInMix = VoiceComparison & { readonly cut: string }

/** 声は音量 1 で置く決まりなので、これより小さければ欠けているとみなす。 */
const MIN_GAIN = 0.9

/** 書き出した音の中で、原稿のすべての声がどう聞こえるかを調べる。原稿がなければ空。 */
export const findVoices = async (
  root: string,
  videoId: string,
  mix: Float32Array,
): Promise<readonly VoiceInMix[]> => {
  const narration = await loadNarration(root, videoId)
  const { fps } = loadComposition(root, videoId)
  return (narration?.lines ?? []).map(({ cut, from }) => {
    const file = join('public', narrationDirectory(videoId), `${cut}.wav`)
    const voice = readSamples(root, file)
    return { cut, ...compareWithVoice(mix, voice, from, SAMPLE_RATE, fps) }
  })
}

export const isVoiceMissing = ({ gain }: VoiceInMix): boolean => gain < MIN_GAIN
