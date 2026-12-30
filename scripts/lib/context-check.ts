export type SharedFile = {
  readonly path: string
  readonly content: string
}

/** 全作業で読まれる共通ファイルに書かれた動画 ID を、人が読める文の一覧で返す。 */
export const findLeakedIds = (
  files: readonly SharedFile[],
  videoIds: readonly string[],
): readonly string[] =>
  files.flatMap(({ path, content }) => {
    const text = `${path}\n${content}`.toLowerCase()

    return videoIds
      .filter((id) => text.includes(id.toLowerCase()))
      .map((id) => `${path} に動画固有の名前がある: ${id}`)
  })
