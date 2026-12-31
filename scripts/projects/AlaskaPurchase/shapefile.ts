/** Shapefile の多角形と属性を読む。Natural Earth の国の形だけを想定した最小限のもの。 */

export type Ring = readonly (readonly [number, number])[]
export type Attributes = Readonly<Record<string, string>>

const POLYGON = 5
const HEADER_BYTES = 100

const readPolygon = (record: Buffer): readonly Ring[] => {
  const type = record.readInt32LE(0)
  if (type === 0) return []
  if (type !== POLYGON) {
    throw new Error(`多角形ではない図形があります（種類 ${type}）`)
  }
  const partCount = record.readInt32LE(36)
  const pointCount = record.readInt32LE(40)
  const pointsAt = 44 + partCount * 4
  const starts = Array.from({ length: partCount }, (_, i) =>
    record.readInt32LE(44 + i * 4),
  )
  return starts.map((start, i) =>
    Array.from(
      { length: (starts[i + 1] ?? pointCount) - start },
      (_, j): readonly [number, number] => {
        const at = pointsAt + (start + j) * 16
        return [record.readDoubleLE(at), record.readDoubleLE(at + 8)]
      },
    ),
  )
}

/** .shp の中身を、図形ごとの輪の一覧にする。 */
export const readShapes = (shp: Buffer): readonly (readonly Ring[])[] => {
  if (shp.length < HEADER_BYTES || shp.readInt32BE(0) !== 9994) {
    throw new Error('.shp の形式ではありません')
  }
  const collect = function* (): Generator<readonly Ring[]> {
    let at = HEADER_BYTES
    while (at < shp.length) {
      const bytes = shp.readInt32BE(at + 4) * 2
      yield readPolygon(shp.subarray(at + 8, at + 8 + bytes))
      at += 8 + bytes
    }
  }
  return [...collect()]
}

/** .dbf の中身を、行ごとの属性にする。値は文字列のまま返す。 */
export const readAttributes = (dbf: Buffer): readonly Attributes[] => {
  const rowCount = dbf.readUInt32LE(4)
  const headerBytes = dbf.readUInt16LE(8)
  const rowBytes = dbf.readUInt16LE(10)
  const fieldCount = Math.floor((headerBytes - 33) / 32)
  const sizes = Array.from({ length: fieldCount }, (_, i) =>
    dbf.readUInt8(32 + i * 32 + 16),
  )
  const fields = sizes.map((size, i) => ({
    name: dbf
      .toString('latin1', 32 + i * 32, 32 + i * 32 + 11)
      .replace(/\0.*$/s, ''),
    size,
    // 各行の先頭の 1 バイトは、削除の印。
    offset: 1 + sizes.slice(0, i).reduce((sum, value) => sum + value, 0),
  }))
  return Array.from({ length: rowCount }, (_, row) => {
    const start = headerBytes + row * rowBytes
    return Object.fromEntries(
      fields.map(({ name, size, offset }) => [
        name,
        dbf
          .toString('utf8', start + offset, start + offset + size)
          .replaceAll('\0', '')
          .trim(),
      ]),
    )
  })
}
