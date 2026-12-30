import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Cut = {
  readonly cut: string
  /** 動画の先頭からの秒数。 */
  readonly from: number
  readonly until: number
}

export type StoryboardLine = Cut & { readonly text: string }

export type Storyboard = {
  readonly cuts: readonly Cut[]
  /** 「ナレーション」の章がなければ null。 */
  readonly narration: readonly StoryboardLine[] | null
}

type Row = Readonly<Record<string, string>>

const headingLevel = (line: string): number =>
  /^(#+) /.exec(line)?.[1].length ?? 0

/** 見出しの下から、同じか上の段の見出しが出るまでの行。 */
const readSection = (
  markdown: string,
  title: string,
): readonly string[] | null => {
  // ひな形の説明や、コメントにした古い表は読まない。
  const lines = markdown.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)
  const start = lines.findIndex(
    (line) => headingLevel(line) > 0 && line.replace(/^#+ /, '').trim() === title,
  )
  if (start === -1) return null

  const level = headingLevel(lines[start])
  const rest = lines.slice(start + 1)
  const end = rest.findIndex((line) => {
    const next = headingLevel(line)
    return next > 0 && next <= level
  })
  return end === -1 ? rest : rest.slice(0, end)
}

const splitCells = (line: string): readonly string[] =>
  line
    .trim()
    .replace(/^\||(?<!\\)\|$/g, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.replaceAll('\\|', '|').trim())

/** 章の最初の表を、列の名前をキーにして読む。 */
const readTable = (
  section: readonly string[],
  title: string,
  required: readonly string[],
): readonly Row[] => {
  const start = section.findIndex((line) => line.trim().startsWith('|'))
  if (start === -1) throw new Error(`「${title}」に表がありません`)

  const rest = section.slice(start)
  const end = rest.findIndex((line) => !line.trim().startsWith('|'))
  const [header, separator, ...body] = end === -1 ? rest : rest.slice(0, end)
  if (!separator || !/^[\s|:-]+$/.test(separator)) {
    throw new Error(`「${title}」の表の 2 行目に、| --- | の区切りがありません`)
  }
  const columns = splitCells(header)
  const missing = required.filter((name) => !columns.includes(name))
  if (missing.length > 0) {
    throw new Error(`「${title}」の表に列がありません: ${missing.join('、')}`)
  }
  const rows: readonly Row[] = body.map((line) => {
    const cells = splitCells(line)
    return Object.fromEntries(columns.map((name, i) => [name, cells[i] ?? '']))
  })
  const repeated = rows.find(
    (row, i) => rows.findIndex(({ 番号 }) => 番号 === row.番号) !== i,
  )
  if (repeated) {
    throw new Error(`「${title}」に同じ番号が 2 行あります: ${repeated.番号}`)
  }
  return rows
}

const toSeconds = (minutes: string, seconds: string): number =>
  Number(minutes) * 60 + Number(seconds)

const CUT_TIME =
  /^(\d+):([0-5]?\d(?:\.\d+)?)\s*[-–〜~]\s*(\d+):([0-5]?\d(?:\.\d+)?)$/

const parseCut = (row: Row): Cut => {
  const match = CUT_TIME.exec(row.時間)
  const from = match ? toSeconds(match[1], match[2]) : 0
  const until = match ? toSeconds(match[3], match[4]) : 0
  if (until <= from) {
    throw new Error(
      `「カット」の ${row.番号}: 時間は 0:03-0:06 の形で書いてください（いまは「${row.時間}」）`,
    )
  }
  return { cut: row.番号, from, until }
}

const parseSeconds = (row: Row, column: string): number => {
  if (!/^\d+(\.\d+)?$/.test(row[column])) {
    throw new Error(
      `「ナレーション」の ${row.番号}: ${column}は秒数で書いてください`,
    )
  }
  return Number(row[column])
}

export const parseStoryboard = (markdown: string): Storyboard => {
  const cuts = readSection(markdown, 'カット')
  if (!cuts) throw new Error('「カット」の章がありません')
  const narration = readSection(markdown, 'ナレーション')

  return {
    cuts: readTable(cuts, 'カット', ['番号', '時間']).map(parseCut),
    narration:
      narration &&
      readTable(narration, 'ナレーション', [
        '番号',
        '始まり',
        '終わりの限度',
        '原稿',
      ]).map((row) => ({
        cut: row.番号,
        from: parseSeconds(row, '始まり'),
        until: parseSeconds(row, '終わりの限度'),
        text: row.原稿,
      })),
  }
}

/** 動画の絵コンテを読む。ファイルがなければ null。 */
export const loadStoryboard = (
  root: string,
  videoId: string,
): Storyboard | null => {
  const file = `storyboards/${videoId}.md`
  const path = join(root, file)
  if (!existsSync(path)) return null
  try {
    return parseStoryboard(readFileSync(path, 'utf8'))
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`${file}: ${message}`, { cause: error })
  }
}
