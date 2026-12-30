/**
 * 原稿（src/compositions/<動画ID>/narration.ts）から、VOICEVOX で声を作る。
 * 使い方: npm run narration -- <動画ID>
 *         npm run narration -- --voices   使える声の一覧
 *
 * 出力先は public/projects/<動画ID>/narration/。原稿を直したら実行し直す（フォルダごと置き換える）。
 */
import { join } from 'node:path'

import { listDirectories } from './lib/files.ts'
import {
  findNarrationProblems,
  findScriptProblems,
  narrationDirectory,
  spokenText,
} from './lib/narration-check.ts'
import {
  type Clip,
  loadNarration,
  loadRecording,
  saveRecording,
} from './lib/narration-files.ts'
import { createVoicevoxClient, type VoicevoxClient } from './lib/voicevox.ts'
import { readWavDuration } from './lib/wav.ts'

const ROOT = join(import.meta.dirname, '..')
const ENGINE_URL = process.env.VOICEVOX_URL ?? 'http://127.0.0.1:50021'

const print = (text: string): boolean => process.stdout.write(`${text}\n`)

const printVoices = async (client: VoicevoxClient): Promise<void> => {
  const voices = await client.listVoices()
  print(voices.map(({ speaker, style }) => `${speaker}（${style}）`).join('\n'))
}

const generate = async (
  client: VoicevoxClient,
  videoId: string,
): Promise<void> => {
  if (!listDirectories(join(ROOT, 'src/compositions')).includes(videoId)) {
    throw new Error(`動画が見つかりません: ${videoId}`)
  }
  const narration = await loadNarration(ROOT, videoId)
  if (!narration) {
    throw new Error(`原稿がありません: src/compositions/${videoId}/narration.ts`)
  }
  const { voice, lines } = narration
  if (!voice) {
    throw new Error(
      '声が決まっていません。npm run narration -- --voices で選び、narration.ts の voice に書いてください。',
    )
  }
  const scriptProblems = findScriptProblems(narration)
  if (scriptProblems.length > 0) throw new Error(scriptProblems.join('\n'))

  const synthesize = await client.prepare(voice)
  const clips = await lines.reduce<Promise<readonly Clip[]>>(
    async (made, line) => {
      const previous = await made
      const spoken = spokenText(line)
      const wav = await synthesize(spoken)
      return [...previous, { cut: line.cut, spoken, wav }]
    },
    Promise.resolve([]),
  )
  saveRecording(ROOT, videoId, voice, clips)
  const recording = loadRecording(ROOT, videoId)

  print(`作成: public/${narrationDirectory(videoId)}/`)
  lines.forEach(({ cut, from, until }, i) =>
    print(
      `  ${cut}  ${readWavDuration(clips[i].wav).toFixed(2)} 秒 / 枠 ${(until - from).toFixed(2)} 秒`,
    ),
  )
  print(`概要欄に書くクレジット: VOICEVOX:${voice.speaker}`)

  const problems = findNarrationProblems(narration, recording)
  if (problems.length > 0) {
    throw new Error(
      `${problems.join('\n')}\n原稿を短くするか、voice の speed を上げて、作り直してください。`,
    )
  }
}

const main = async (): Promise<void> => {
  const [target, ...rest] = process.argv.slice(2)
  if (!target || rest.length > 0) {
    throw new Error('使い方: npm run narration -- <動画ID> または --voices')
  }
  const client = createVoicevoxClient(ENGINE_URL)
  await (target === '--voices' ? printVoices(client) : generate(client, target))
}

try {
  await main()
} catch (error) {
  process.stderr.write(
    `エラー: ${error instanceof Error ? error.message : String(error)}\n`,
  )
  process.exit(1)
}
