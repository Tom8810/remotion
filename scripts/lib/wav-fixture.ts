const SAMPLE_RATE = 48000
const BYTES_PER_SAMPLE = 2

const chunk = (id: string, body: Buffer): Buffer => {
  const header = Buffer.alloc(8)
  header.write(id, 0, 'ascii')
  header.writeUInt32LE(body.length, 4)
  return Buffer.concat([header, body])
}

/** テスト用の無音の WAV（48kHz、モノラル、16bit）。 */
export const createSilentWav = (
  seconds: number,
  { withListChunk = false }: { readonly withListChunk?: boolean } = {},
): Buffer => {
  const format = Buffer.alloc(16)
  format.writeUInt16LE(1, 0)
  format.writeUInt16LE(1, 2)
  format.writeUInt32LE(SAMPLE_RATE, 4)
  format.writeUInt32LE(SAMPLE_RATE * BYTES_PER_SAMPLE, 8)
  format.writeUInt16LE(BYTES_PER_SAMPLE, 12)
  format.writeUInt16LE(BYTES_PER_SAMPLE * 8, 14)

  const samples = Buffer.alloc(
    Math.round(seconds * SAMPLE_RATE) * BYTES_PER_SAMPLE,
  )
  return chunk(
    'RIFF',
    Buffer.concat([
      Buffer.from('WAVE', 'ascii'),
      chunk('fmt ', format),
      ...(withListChunk ? [chunk('LIST', Buffer.alloc(10))] : []),
      chunk('data', samples),
    ]),
  )
}
