import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { listFiles } from './files.ts'
import { loadRecording, saveRecording } from './narration-files.ts'
import { createSilentWav } from './wav-fixture.ts'

const voice = { speaker: '声の名前', style: 'ノーマル', speed: 1 }
const createClip = (cut: string, seconds: number) => ({
  cut,
  spoken: `${cut} の文`,
  wav: createSilentWav(seconds),
})

let root: string
const directory = (): string => join(root, 'public/projects/Demo/narration')

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'narration-'))
})
afterEach(() => {
  rmSync(root, { recursive: true, force: true })
})

describe('saveRecording と loadRecording', () => {
  it('まだ作っていなければ null を返す', () => {
    expect(loadRecording(root, 'Demo')).toBeNull()
  })

  it('保存した音声の長さを、ファイルから測って返す', () => {
    saveRecording(root, 'Demo', voice, [createClip('A-1', 1.5)])

    expect(loadRecording(root, 'Demo')).toEqual({
      voice,
      lines: [{ cut: 'A-1', spoken: 'A-1 の文', durationInSeconds: 1.5 }],
    })
  })

  it('作り直すと、なくなったカットの音声は残らない', () => {
    saveRecording(root, 'Demo', voice, [
      createClip('A-1', 1),
      createClip('A-2', 1),
    ])
    saveRecording(root, 'Demo', voice, [createClip('A-1', 2)])

    expect([...listFiles(directory())].sort()).toEqual([
      'A-1.wav',
      'manifest.json',
    ])
    expect(listFiles(join(root, 'work'))).toEqual([])
  })

  it('書き込みに失敗したら、前の音声をそのまま残す', () => {
    saveRecording(root, 'Demo', voice, [createClip('A-1', 1)])

    expect(() =>
      saveRecording(root, 'Demo', voice, [
        createClip('A-1', 2),
        createClip('ないフォルダ/A-2', 2),
      ]),
    ).toThrow()
    expect(loadRecording(root, 'Demo')?.lines).toEqual([
      { cut: 'A-1', spoken: 'A-1 の文', durationInSeconds: 1 },
    ])
  })

  it('音声ファイルが消えていれば、長さを null にする', () => {
    saveRecording(root, 'Demo', voice, [createClip('A-1', 1)])
    rmSync(join(directory(), 'A-1.wav'))

    expect(loadRecording(root, 'Demo')?.lines[0].durationInSeconds).toBeNull()
  })

  it('音声ファイルが壊れていれば、ファイル名を伝える', () => {
    saveRecording(root, 'Demo', voice, [createClip('A-1', 1)])
    writeFileSync(join(directory(), 'A-1.wav'), 'broken')

    expect(() => loadRecording(root, 'Demo')).toThrow('A-1.wav')
  })
})
