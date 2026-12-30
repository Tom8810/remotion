type CataloguedAsset = {
  readonly file: string
  readonly original: string
}

export type AssetCheckInput = {
  /** コードが参照するファイル。public/ からの相対パス。 */
  readonly referenced: readonly string[]
  readonly catalog: readonly CataloguedAsset[]
  /**
   * カタログと突き合わせる範囲。public/ からの相対パスで、末尾に / を付ける。
   * コードのない動画の素材は対象にしない。
   */
  readonly scopes: readonly string[]
  /** スクリプトで作り直せるファイル。原本がないので、カタログに載せなくてよい。 */
  readonly generated?: readonly string[]
  /** public/ からの相対パス。 */
  readonly publicFiles: readonly string[]
  /** sources/ からの相対パス。 */
  readonly sourceFiles: readonly string[]
}

const difference = (
  items: readonly string[],
  excluded: readonly string[],
): readonly string[] => {
  const excludedSet = new Set(excluded)
  return [...new Set(items)].filter((item) => !excludedSet.has(item))
}

/** 素材とカタログの食い違いを、人が読める文の一覧で返す。問題がなければ空。 */
export const findAssetProblems = ({
  referenced,
  catalog,
  scopes,
  generated = [],
  publicFiles,
  sourceFiles,
}: AssetCheckInput): readonly string[] => {
  const catalogued = catalog.map(({ file }) => file)
  const originals = catalog.map(({ original }) => original)
  const inScope = publicFiles.filter((file) =>
    scopes.some((scope) => file.startsWith(scope)),
  )

  return [
    ...difference([...referenced, ...catalogued], publicFiles).map(
      (file) => `素材がない: public/${file}`,
    ),
    ...difference(originals, sourceFiles).map(
      (file) => `原本がない: sources/${file}`,
    ),
    ...difference(inScope, [...catalogued, ...generated]).map(
      (file) => `カタログに載っていない: public/${file}`,
    ),
  ]
}
