import { AbsoluteFill } from 'remotion'

type Point = readonly [number, number]

type DimensionLineProps = {
  readonly from: Point
  readonly to: Point
  /** 0 で見えず、1 で to まで届く。 */
  readonly progress: number
}

const TICK = 26

/** 寸法線。両端に、線と直角の短い線が付く。座標は画面の px。 */
export const DimensionLine: React.FC<DimensionLineProps> = ({
  from,
  to,
  progress,
}) => {
  if (progress <= 0) return null

  const length = Math.hypot(to[0] - from[0], to[1] - from[1])
  const direction: Point = [
    (to[0] - from[0]) / length,
    (to[1] - from[1]) / length,
  ]
  const tip: Point = [
    from[0] + direction[0] * length * progress,
    from[1] + direction[1] * length * progress,
  ]
  const tick = ([x, y]: Point): string =>
    `M ${x - direction[1] * TICK} ${y + direction[0] * TICK} L ${x + direction[1] * TICK} ${y - direction[0] * TICK}`
  const path = `M ${from.join(' ')} L ${tip.join(' ')} ${tick(from)} ${tick(tip)}`

  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" fill="none" strokeLinecap="round">
        <path d={path} stroke="#04182b" strokeWidth={18} />
        <path d={path} stroke="#ffe45c" strokeWidth={9} />
      </svg>
    </AbsoluteFill>
  )
}

type LeaderProps = {
  readonly from: Point
  /** 指し示す場所。小さな丸が付く。 */
  readonly to: Point
  readonly opacity: number
}

/** ラベルから場所を指す細い線。 */
export const Leader: React.FC<LeaderProps> = ({ from, to, opacity }) => (
  <AbsoluteFill style={{ opacity }}>
    <svg viewBox="0 0 1080 1920" fill="none" strokeLinecap="round">
      <path
        d={`M ${from.join(' ')} L ${to.join(' ')}`}
        stroke="#ffe45c"
        strokeWidth={4}
      />
      <circle
        cx={to[0]}
        cy={to[1]}
        r={11}
        fill="#04182b"
        stroke="#ffe45c"
        strokeWidth={5}
      />
    </svg>
  </AbsoluteFill>
)
