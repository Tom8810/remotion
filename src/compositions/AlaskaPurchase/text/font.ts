import { loadFont } from '@remotion/google-fonts/NotoSerifJP'

const { fontFamily } = loadFont('normal', {
  weights: ['700'],
  subsets: ['japanese', 'latin'],
  // 日本語は細かく分かれて読み込まれるため、リクエスト数の警告は抑える。
  ignoreTooManyRequestsWarning: true,
})

export const serifFontFamily = `${fontFamily}, "Hiragino Mincho ProN", "Yu Mincho", serif`
