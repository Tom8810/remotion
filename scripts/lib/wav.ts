const HEADER_SIZE = 12
const CHUNK_HEADER_SIZE = 8
const BYTE_RATE_OFFSET = 8

type Chunk = {
  readonly id: string
  readonly start: number
  readonly size: number
}

function* readChunks(wav: Buffer): Generator<Chunk> {
  let offset = HEADER_SIZE
  while (offset + CHUNK_HEADER_SIZE <= wav.length) {
    const size = wav.readUInt32LE(offset + 4)
    const start = offset + CHUNK_HEADER_SIZE
    if (start + size > wav.length) {
      throw new Error('WAV ファイルが途中で切れています')
    }
    yield { id: wav.toString('ascii', offset, offset + 4), start, size }
    // 奇数の長さのチャンクには、1 バイトの詰め物が付く。
    offset = start + size + (size % 2)
  }
}

/** WAV の長さを秒で返す。 */
export const readWavDuration = (wav: Buffer): number => {
  const isWav =
    wav.length > HEADER_SIZE &&
    wav.toString('ascii', 0, 4) === 'RIFF' &&
    wav.toString('ascii', 8, 12) === 'WAVE'
  if (!isWav) throw new Error('WAV ファイルではありません')

  const chunks = [...readChunks(wav)]
  const format = chunks.find(({ id }) => id === 'fmt ')
  const data = chunks.find(({ id }) => id === 'data')
  if (!format || format.size < 16 || !data) {
    throw new Error('WAV の中身を読み取れません')
  }

  const byteRate = wav.readUInt32LE(format.start + BYTE_RATE_OFFSET)
  if (byteRate === 0 || data.size === 0) throw new Error('WAV の音が空です')
  return data.size / byteRate
}
