/** ナレーションの原稿。声は npm run narration で作る。 */
export type NarrationLine = {
  /** 絵コンテのカット番号。ファイル名にもなる。 */
  readonly cut: string
  /** 話し始める時刻。動画の先頭からの秒数。 */
  readonly from: number
  /** 話し終わりの限度。超えると npm run check がエラーにする。 */
  readonly until: number
  readonly text: string
  /** 読み間違えるときだけ、読ませたい文をかなで書く。画面や絵コンテには出ない。 */
  readonly reading?: string
}

export type Voice = {
  /** VOICEVOX の声の名前とスタイル。npm run narration -- --voices で一覧が出る。 */
  readonly speaker: string
  readonly style: string
  /** 話す速さ。1 が標準。 */
  readonly speed: number
}

/**
 * どの動画でも使う、既定の声。別の声にしたい動画だけ、narration.ts に Voice を直接書く。
 * 個人の利用は表記だけでよいが、企業が関わる動画では事前確認が必要（README.md）。
 * ここを変えると、この声を使うすべての動画で作り直しが必要になる。
 */
export const defaultVoice: Voice = {
  speaker: '青山龍星',
  style: 'ノーマル',
  speed: 1,
}

export type Narration = {
  /** 声を作る直前まで null。書いたら npm run narration で作る（作るまで検査が通らない）。 */
  readonly voice: Voice | null
  readonly lines: readonly NarrationLine[]
}
