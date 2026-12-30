export type AssetCheckInput = {
  /** コードが参照するファイル。public/ からの相対パス。 */
  readonly required: readonly string[]
  /** カタログに載っている外部素材。public/ からの相対パス。 */
  readonly catalogued: readonly string[]
  /** カタログに載っている原本。sources/external/ からの相対パス。 */
  readonly originals: readonly string[]
  readonly publicFiles: readonly string[]
  readonly originalFiles: readonly string[]
}

const EXTERNAL_PREFIX = 'external/'

const without = (
  items: readonly string[],
  excluded: readonly string[],
): readonly string[] => {
  const excludedSet = new Set(excluded)
  return items.filter((item) => !excludedSet.has(item))
}

/** 素材とカタログの食い違いを、人が読める文の一覧で返す。問題がなければ空。 */
export const findAssetProblems = ({
  required,
  catalogued,
  originals,
  publicFiles,
  originalFiles,
}: AssetCheckInput): readonly string[] => {
  const externalFiles = publicFiles.filter((file) =>
    file.startsWith(EXTERNAL_PREFIX),
  )

  return [
    ...without([...required, ...catalogued], publicFiles).map(
      (file) => `素材がない: public/${file}`,
    ),
    ...without(originals, originalFiles).map(
      (file) => `原本がない: sources/external/${file}`,
    ),
    ...without(externalFiles, catalogued).map(
      (file) => `カタログに載っていない: public/${file}`,
    ),
    ...without(originalFiles, originals).map(
      (file) => `カタログに載っていない原本: sources/external/${file}`,
    ),
  ]
}
