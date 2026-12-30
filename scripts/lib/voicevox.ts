import { z } from 'zod'

import type { Voice } from '../../src/assets/narration.ts'

const speakersSchema = z.array(
  z.object({
    name: z.string(),
    styles: z.array(
      z.object({
        name: z.string(),
        id: z.number().int(),
        // 古いエンジンには type がない。その場合はすべて話す声。
        type: z.string().default('talk'),
      }),
    ),
  }),
)

/** 文を読み上げる声の種類。歌の声は、読み上げに使えない。 */
const TALK_TYPES: readonly string[] = ['talk', 'streaming_talk']

const querySchema = z.looseObject({})

type ListedVoice = {
  readonly speaker: string
  readonly style: string
  readonly id: number
}

type Synthesize = (text: string) => Promise<Buffer>

export type VoicevoxClient = {
  readonly listVoices: () => Promise<readonly ListedVoice[]>
  /** 声を選び、文を渡すと WAV を返す関数を作る。 */
  readonly prepare: (voice: Voice) => Promise<Synthesize>
}

const reasonOf = (error: unknown): string => {
  const cause = error instanceof Error ? (error.cause ?? error) : error
  if (!(cause instanceof Error)) return String(cause)
  return 'code' in cause ? String(cause.code) : cause.message
}

/** VOICEVOX エンジンの HTTP API を呼ぶ。アプリを起動しているあいだだけ使える。 */
export const createVoicevoxClient = (baseUrl: string): VoicevoxClient => {
  if (!/^https?:\/\//.test(baseUrl) || !URL.canParse(baseUrl)) {
    throw new Error(
      `VOICEVOX_URL は http:// から始まる URL にしてください: ${baseUrl}`,
    )
  }

  const request = async (
    path: string,
    query: Readonly<Record<string, string>>,
    init: RequestInit = {},
  ): Promise<Response> => {
    const url = new URL(path, baseUrl)
    url.search = new URLSearchParams(query).toString()

    const response = await fetch(url, init).catch((error: unknown) => {
      throw new Error(
        `${baseUrl} につながりません（${reasonOf(error)}）。VOICEVOX を起動してから、もう一度実行してください。`,
        { cause: error },
      )
    })
    if (!response.ok) {
      throw new Error(
        `VOICEVOX がエラーを返しました（${path} ${response.status}）: ${await response.text()}`,
      )
    }
    return response
  }

  const listVoices = async (): Promise<readonly ListedVoice[]> => {
    const response = await request('/speakers', {})
    return speakersSchema.parse(await response.json()).flatMap((speaker) =>
      speaker.styles
        .filter(({ type }) => TALK_TYPES.includes(type))
        .map(({ name, id }) => ({ speaker: speaker.name, style: name, id })),
    )
  }

  const prepare = async (voice: Voice): Promise<Synthesize> => {
    const found = (await listVoices()).find(
      ({ speaker, style }) =>
        speaker === voice.speaker && style === voice.style,
    )
    if (!found) {
      throw new Error(
        `声が見つかりません: ${voice.speaker}（${voice.style}）。npm run narration -- --voices で一覧を確かめてください。`,
      )
    }
    const speaker = String(found.id)

    return async (text) => {
      const query = await request(
        '/audio_query',
        { text, speaker },
        { method: 'POST' },
      )
      const wav = await request(
        '/synthesis',
        { speaker },
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...querySchema.parse(await query.json()),
            speedScale: voice.speed,
            // 前後の無音を短くして、原稿の時刻どおりに話し始めるようにする。
            prePhonemeLength: 0.05,
            postPhonemeLength: 0.1,
            outputSamplingRate: 48000,
            outputStereo: false,
          }),
        },
      )
      return Buffer.from(await wav.arrayBuffer())
    }
  }

  return { listVoices, prepare }
}
