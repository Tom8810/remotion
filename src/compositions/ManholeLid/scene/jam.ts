import { HOLE_SIZE, LID_SIZE, LID_THICKNESS } from './dimensions'

type JamPose = {
  /** ふたの中心の高さ（道路の面が 0）。 */
  readonly y: number
  /** ふたの中心の奥行き。傾けた分だけずれる。 */
  readonly z: number
  readonly lean: number
}

/**
 * 立てた丸いふたが、縁に引っかかって止まる位置。
 * ふたの弦の長さが穴の幅と同じになる高さで止まる。lean は奥への傾き（ラジアン）。
 * 縁の上の面は、道路からふたの厚みの分だけ下にある。
 */
export const jamPose = (lean: number): JamPose => {
  const lidRadius = LID_SIZE / 2
  const halfThickness = LID_THICKNESS / 2
  // 厚みがあるぶん、表と裏の角は穴の少し狭いところに当たる。
  const halfChord = Math.sqrt((HOLE_SIZE / 2) ** 2 - halfThickness ** 2)
  const centerToChord = Math.sqrt(lidRadius ** 2 - halfChord ** 2)

  return {
    y: -LID_THICKNESS + centerToChord * Math.cos(lean),
    z: -centerToChord * Math.sin(lean),
    lean,
  }
}
