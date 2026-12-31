import { Easing, interpolate, useCurrentFrame } from 'remotion'

import { clamp } from '../map/clamp'

const COIN_WIDTH = 150
const COIN_HEIGHT = 56
const COIN_STEP = 25
const FALL_FRAMES = 9

/** 山ごとの位置（px）と枚数。奥の山から順に並べる。 */
const STACKS = [
  { x: 390, y: 900, count: 6 },
  { x: 560, y: 885, count: 9 },
  { x: 710, y: 905, count: 5 },
  { x: 475, y: 960, count: 7 },
  { x: 640, y: 965, count: 6 },
] as const

const Coin: React.FC<{ readonly x: number; readonly y: number }> = ({
  x,
  y,
}) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      d={`M${-COIN_WIDTH / 2} 0 v20 a${COIN_WIDTH / 2} ${COIN_HEIGHT / 2} 0 0 0 ${COIN_WIDTH} 0 v-20 z`}
      fill="#a8741a"
      stroke="#6d480c"
      strokeWidth={2.5}
    />
    <ellipse
      rx={COIN_WIDTH / 2}
      ry={COIN_HEIGHT / 2}
      fill="#f0c04a"
      stroke="#6d480c"
      strokeWidth={2.5}
    />
    <ellipse
      rx={COIN_WIDTH / 2 - 17}
      ry={COIN_HEIGHT / 2 - 8}
      fill="#e3ac33"
      stroke="#b9831f"
      strokeWidth={3}
    />
  </g>
)

/** 硬貨が上から落ちて、5 つの山に積まれる。startAt から始まり、最後の 1 枚は約 34 フレーム後に着く。 */
export const CoinPile: React.FC<{ readonly startAt: number }> = ({
  startAt,
}) => {
  const frame = useCurrentFrame()

  return (
    <svg
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        filter: 'drop-shadow(0 14px 12px rgba(0,0,0,0.5))',
      }}
    >
      {STACKS.map(({ x, y, count }, stack) =>
        Array.from({ length: count }, (_, i) => {
          const start = startAt + stack * 1.5 + i * 2.8
          if (frame < start) return null
          const drop = interpolate(
            frame,
            [start, start + FALL_FRAMES],
            [330, 0],
            { ...clamp, easing: Easing.in(Easing.quad) },
          )
          return (
            <g
              key={`${stack}-${i}`}
              opacity={interpolate(frame, [start, start + 3], [0, 1], clamp)}
            >
              <Coin
                x={x + Math.sin(stack * 3 + i * 2.1) * 5}
                y={y - i * COIN_STEP - drop}
              />
            </g>
          )
        }),
      )}
    </svg>
  )
}
