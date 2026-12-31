import { JAPAN_GREEN } from './colors'
import shapes from './shapes.json'

type JapanShapeProps = {
  /** 地図と同じ倍率（px / km）。 */
  readonly scale: number
  readonly style?: React.CSSProperties
}

/** 日本の形。地図と同じ図法と縮尺で描く。left / top は、東経 137 度、北緯 38 度の位置。 */
export const JapanShape: React.FC<JapanShapeProps> = ({ scale, style }) => (
  <svg
    width={1}
    height={1}
    overflow="visible"
    style={{ position: 'absolute', ...style }}
  >
    <g transform={`scale(${scale})`}>
      <path
        d={shapes.japan.fill}
        fill={JAPAN_GREEN}
        stroke="#efe6c4"
        strokeWidth={2.4}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  </svg>
)
