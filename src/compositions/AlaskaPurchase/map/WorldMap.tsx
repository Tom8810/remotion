import { AbsoluteFill, Img, staticFile } from 'remotion'

import { type Camera, cameraMatrix } from './camera'
import { type LonLat, project } from './projection'
import { RELIEF_KM_PER_PIXEL, RELIEF_SIZE } from './relief'
import shapes from './shapes.json'

type Reveal = {
  /** 色が広がり始める場所。 */
  readonly from: LonLat
  /** 色が届いている距離（km）。 */
  readonly radius: number
}

export type Territory = {
  readonly shape: 'alaska' | 'america' | 'hawaii' | 'canada' | 'russia'
  readonly color: string
  readonly opacity?: number
  /** にじむように広がる途中の状態。省くと全体を塗る。 */
  readonly reveal?: Reveal
  /** 海岸線と国境の濃さ。0〜1。広がる途中の色には、まだ線を引かない。 */
  readonly outline?: number
  /** 縁の光。0 でなし、1 で最も強い。 */
  readonly glow?: number
}

type WorldMapProps = {
  readonly camera: Camera
  readonly territories?: readonly Territory[]
  /** 海と、色を塗らない陸の暗さ。0〜1。 */
  readonly dim?: number
  /** アラスカとカナダの国境の光。0〜1。 */
  readonly frontierGlow?: number
}

const LAND = [
  shapes.other,
  shapes.russia,
  shapes.canada,
  shapes.america,
  shapes.hawaii,
  shapes.alaska,
]
const EVERYWHERE = { x: -9000, y: -9000, width: 18000, height: 18000 } as const
const RELIEF_KM = RELIEF_SIZE * RELIEF_KM_PER_PIXEL

const RevealMask: React.FC<{ readonly id: string; readonly reveal: Reveal }> = ({
  id,
  reveal: { from, radius },
}) => {
  const [cx, cy] = project(from)
  return (
    <mask id={id} maskUnits="userSpaceOnUse" {...EVERYWHERE}>
      <radialGradient id={`${id}-soft`}>
        <stop offset="0.72" stopColor="#ffffff" />
        <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
      </radialGradient>
      <filter id={`${id}-rough`} filterUnits="userSpaceOnUse" {...EVERYWHERE}>
        <feTurbulence baseFrequency={0.0022} numOctaves={3} seed={4} />
        <feDisplacementMap
          in="SourceGraphic"
          scale={900}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
      <g filter={`url(#${id}-rough)`}>
        <circle
          cx={cx}
          cy={cy}
          r={Math.max(radius, 0)}
          fill={`url(#${id}-soft)`}
        />
      </g>
    </mask>
  )
}

const Lines: React.FC<{
  readonly d: string
  readonly color: string
  readonly width: number
  readonly opacity: number
}> = ({ d, color, width, opacity }) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeOpacity={opacity}
    strokeLinejoin="round"
    strokeLinecap="round"
    vectorEffect="non-scaling-stroke"
  />
)

/** 光る線。太く薄い線を重ねて、縁がにじんで見えるようにする。 */
const Glow: React.FC<{ readonly d: string; readonly strength: number }> = ({
  d,
  strength,
}) => (
  <>
    <Lines d={d} color="#ffe9a8" width={26} opacity={0.12 * strength} />
    <Lines d={d} color="#ffe9a8" width={14} opacity={0.22 * strength} />
    <Lines d={d} color="#fff6d8" width={5} opacity={0.95 * strength} />
  </>
)

/** 暗い地形図に、国を 1 色ずつ塗った地図。 */
export const WorldMap: React.FC<WorldMapProps> = ({
  camera,
  territories = [],
  dim = 0,
  frontierGlow = 0,
}) => {
  const transform = `matrix(${cameraMatrix(camera).join(' ')})`
  const visible = territories.filter(
    ({ opacity = 1, reveal }) => opacity > 0 && (!reveal || reveal.radius > 0),
  )

  return (
    <AbsoluteFill style={{ backgroundColor: '#0e2747', isolation: 'isolate' }}>
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920">
          <g transform={transform}>
            {LAND.map(({ fill }, i) => (
              <Lines key={i} d={fill} color="#3f74ad" width={22} opacity={0.14} />
            ))}
            {LAND.map(({ fill }, i) => (
              <path key={i} d={fill} fill="#4b4a43" />
            ))}
          </g>
          <rect width={1080} height={1920} fill="#04080f" opacity={dim} />
          <g transform={transform}>
            {visible.map(({ shape, color, opacity = 1, reveal }, i) => (
              <g key={i} opacity={opacity}>
                {reveal ? (
                  <RevealMask id={`reveal-${i}`} reveal={reveal} />
                ) : null}
                <path
                  d={shapes[shape].fill}
                  fill={color}
                  mask={reveal ? `url(#reveal-${i})` : undefined}
                />
              </g>
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <Img
        src={staticFile('projects/AlaskaPurchase/image/relief.jpg')}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: RELIEF_KM,
          height: RELIEF_KM,
          maxWidth: 'none',
          transformOrigin: '0 0',
          transform: `matrix(${cameraMatrix(camera).join(',')}) translate(${-RELIEF_KM / 2}px, ${-RELIEF_KM / 2}px)`,
          mixBlendMode: 'overlay',
          opacity: 0.85,
        }}
      />
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920">
          <g transform={transform}>
            {LAND.map(({ outline }, i) => (
              <Lines
                key={i}
                d={outline}
                color="#d9d2b4"
                width={1.6}
                opacity={0.4 * (1 - dim)}
              />
            ))}
            {visible.map(({ shape, opacity = 1, outline = 1 }, i) => (
              <Lines
                key={i}
                d={shapes[shape].outline}
                color="#efe6c4"
                width={2.4}
                opacity={0.7 * opacity * outline}
              />
            ))}
            {visible.map(({ shape, glow = 0 }, i) =>
              glow > 0 ? (
                <Glow key={i} d={shapes[shape].outline} strength={glow} />
              ) : null,
            )}
            {frontierGlow > 0 ? (
              <Glow d={shapes.frontier} strength={frontierGlow} />
            ) : null}
          </g>
        </svg>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(rgba(3,9,18,0.72) 0%, rgba(3,9,18,0.5) 22%, rgba(3,9,18,0) 36%, rgba(3,9,18,0) 68%, rgba(3,9,18,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  )
}
