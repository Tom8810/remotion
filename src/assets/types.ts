type Origin =
  | { readonly type: 'own' }
  | {
      readonly type: 'external'
      /** 素材本体は Git に入らないので、集め直すときの手がかりになる。 */
      readonly url: string
      readonly license: string
      /** 投稿の概要欄に書く文。書き出しのときに表示する。表記が不要なら null。 */
      readonly credit: string | null
    }

type AssetBase = {
  /** public/ からの相対パス。JSX の staticFile() にも、この値を文字列で直接渡す。 */
  readonly file: string
  /** 原本の、sources/ からの相対パス。1 本の録画から複数を切り出したときは同じ値になる。 */
  readonly original: string
  /** 何が映っているか・鳴っているか。素材を選ぶときはここを読む。 */
  readonly description: string
  readonly origin: Origin
}

type Dimensions = { readonly width: number; readonly height: number }
type Duration = { readonly durationInSeconds: number }

export type Asset =
  | (AssetBase & Dimensions & Duration & { readonly kind: 'video' })
  | (AssetBase & Dimensions & { readonly kind: 'image' })
  | (AssetBase & Duration & { readonly kind: 'audio' })
