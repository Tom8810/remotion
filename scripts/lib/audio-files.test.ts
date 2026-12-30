import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, describe, expect, it } from 'vitest'

import { measureLoudness, readSamples } from './audio-files.ts'
import { run } from './run.ts'

const directory = mkdtempSync(join(tmpdir(), 'audio-files-'))
const makeTone = (channels: number): string => {
  const file = `tone-${channels}.wav`
  run(directory, 'ffmpeg', [
    ...['-v', 'error', '-f', 'lavfi', '-i'],
    `aevalsrc=${Array.from({ length: channels }, () => '0.5*sin(2*PI*440*t)').join('|')}:s=48000:d=1`,
    file,
  ])
  return file
}

afterAll(() => rmSync(directory, { recursive: true, force: true }))

describe('readSamples', () => {
  it.each([1, 2])('%i チャンネルの音を、同じ大きさで読む', (channels) => {
    const samples = readSamples(directory, makeTone(channels))

    expect(samples).toHaveLength(48000)
    expect(samples.reduce((a, b) => Math.max(a, b))).toBeCloseTo(0.5, 2)
  })
})

describe('measureLoudness', () => {
  it('フィルターをかけたあとの音量を測る', () => {
    const file = makeTone(3)
    const original = measureLoudness(directory, file)
    const raised = measureLoudness(directory, file, 'volume=-6dB')

    expect(raised.integrated - original.integrated).toBeCloseTo(-6, 0)
  })
})
