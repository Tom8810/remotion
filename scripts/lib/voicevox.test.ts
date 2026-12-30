import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { text } from 'node:stream/consumers'
import { afterEach, describe, expect, it } from 'vitest'

import { createVoicevoxClient } from './voicevox.ts'
import { createSilentWav } from './wav-fixture.ts'
import { readWavDuration } from './wav.ts'

const speakers = [
  {
    name: '声の名前',
    styles: [
      { name: 'ノーマル', id: 7, type: 'talk' },
      { name: 'ささやき', id: 8, type: 'streaming_talk' },
      { name: 'うた', id: 9, type: 'sing' },
    ],
  },
]

let server: Server | undefined

/** エンジンの代わり。受け取った内容を、返す音の長さと検査用の記録に反映する。 */
const startEngine = async (received: unknown[] = []): Promise<string> => {
  server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost')
    const body = await text(request)
    received.push({
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      body: body === '' ? null : JSON.parse(body),
    })

    if (url.pathname === '/speakers') {
      response.end(JSON.stringify(speakers))
    } else if (url.pathname === '/audio_query') {
      response.end(JSON.stringify({ accent_phrases: [], speedScale: 1 }))
    } else if (url.pathname === '/synthesis') {
      response.end(createSilentWav(1))
    }
  })
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve))
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

afterEach(() => {
  server?.close()
  server = undefined
})

describe('createVoicevoxClient', () => {
  it('話す声だけを一覧にする', async () => {
    const client = createVoicevoxClient(await startEngine())

    expect(await client.listVoices()).toEqual([
      { speaker: '声の名前', style: 'ノーマル', id: 7 },
      { speaker: '声の名前', style: 'ささやき', id: 8 },
    ])
  })

  it('声の名前から番号を引き、速さを付けて音声を作る', async () => {
    const received: unknown[] = []
    const client = createVoicevoxClient(await startEngine(received))
    const synthesize = await client.prepare({
      speaker: '声の名前',
      style: 'ノーマル',
      speed: 1.1,
    })

    expect(readWavDuration(await synthesize('こんにちは & さようなら'))).toBe(1)
    expect(received.slice(1)).toEqual([
      {
        path: '/audio_query',
        query: { text: 'こんにちは & さようなら', speaker: '7' },
        body: null,
      },
      {
        path: '/synthesis',
        query: { speaker: '7' },
        body: expect.objectContaining({
          speedScale: 1.1,
          outputSamplingRate: 48000,
          accent_phrases: [],
        }),
      },
    ])
  })

  it('知らない声なら、一覧の出し方を伝える', async () => {
    const client = createVoicevoxClient(await startEngine())

    await expect(
      client.prepare({ speaker: '別の声', style: 'ノーマル', speed: 1 }),
    ).rejects.toThrow('--voices')
  })

  it('接続先の書き方が誤っていれば、設定名を伝える', () => {
    expect(() => createVoicevoxClient('localhost')).toThrow('VOICEVOX_URL')
  })

  it('エンジンにつながらなければ、起動するよう伝える', async () => {
    const client = createVoicevoxClient('http://127.0.0.1:9')

    await expect(client.listVoices()).rejects.toThrow('VOICEVOX を起動')
  })
})
