import { staticFile } from 'remotion'

type AssetBase = {
  /** public/external/ からの相対パス。例: video/typing-hands-closeup.mp4 */
  readonly file: string
  /** sources/external/ に残した原本の相対パス。 */
  readonly original: string
  /** 何が映っているか・鳴っているか。素材を選ぶときはここを読む。 */
  readonly description: string
  readonly sourceUrl: string
  readonly license: string
}

type Dimensions = { readonly width: number; readonly height: number }
type Duration = { readonly durationInSeconds: number }

export type ExternalAsset =
  | (AssetBase & Dimensions & Duration & { readonly kind: 'video' })
  | (AssetBase & Dimensions & { readonly kind: 'image' })
  | (AssetBase & Duration & { readonly kind: 'audio' })

/**
 * 他のプラットフォームから取得した素材のカタログ。
 * キーは内容がわかる名前にする（取得元の連番は使わない）。
 * 素材本体は Git に入らないので、sourceUrl が集め直すときの手がかりになる。
 *
 * 記入例:
 *   typingHandsCloseup: {
 *     kind: 'video',
 *     file: 'video/typing-hands-closeup.mp4',
 *     original: 'typing-hands-closeup.mov',
 *     description: 'ノート PC で文字を打つ手元のアップ。明るいオフィス、人物の顔なし',
 *     sourceUrl: 'https://example.com/videos/12345',
 *     license: 'Example License（商用可・クレジット不要）',
 *     width: 3840,
 *     height: 2160,
 *     durationInSeconds: 12.4,
 *   },
 */
export const externalAssets = {} as const satisfies Record<
  string,
  ExternalAsset
>

export type ExternalAssetName = keyof typeof externalAssets

export const externalAssetSrc = (name: ExternalAssetName): string => {
  const catalog: Record<string, ExternalAsset> = externalAssets
  return staticFile(`external/${catalog[name].file}`)
}
