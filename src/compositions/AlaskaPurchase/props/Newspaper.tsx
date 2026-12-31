import { project } from '../map/projection'
import shapes from '../map/shapes.json'
import { serifFontFamily } from '../text/font'

type NewspaperProps = {
  /** 見出しの文字。 */
  readonly children: React.ReactNode
  /** 見出しの現れ具合。0〜1。 */
  readonly headline: number
  readonly style?: React.CSSProperties
}

const INK = '#2b2418'
const [ALASKA_X, ALASKA_Y] = project([-152, 63])

const TextLines: React.FC<{
  readonly x: number
  readonly y: number
  readonly width: number
  readonly count: number
}> = ({ x, y, width, count }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <path
        key={i}
        d={`M${x} ${y + i * 21} h${i === count - 1 ? width * 0.6 : width}`}
        stroke={INK}
        strokeOpacity={0.42}
        strokeWidth={7}
      />
    ))}
  </>
)

/** 古い新聞風の紙。実在の新聞ではないので、読める文字は見出しだけにする。 */
export const Newspaper: React.FC<NewspaperProps> = ({
  children,
  headline,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 110,
      top: 440,
      width: 860,
      height: 900,
      backgroundColor: '#e9dcb8',
      boxShadow:
        'inset 0 0 90px rgba(120,84,30,0.45), 0 24px 40px rgba(0,0,0,0.6)',
      ...style,
    }}
  >
    <svg viewBox="0 0 860 900" style={{ position: 'absolute', inset: 0 }}>
      <path
        d="M50 50 H810 M50 62 H810 M50 270 H810"
        stroke={INK}
        strokeWidth={4}
      />
      <rect
        x={50}
        y={300}
        width={470}
        height={350}
        fill="#d8c99f"
        stroke={INK}
        strokeWidth={4}
      />
      <svg x={52} y={302} width={466} height={346} viewBox="0 0 466 346">
        <g
          transform={`translate(250 160) scale(0.17) translate(${-ALASKA_X} ${-ALASKA_Y})`}
        >
          <path
            d={shapes.alaska.fill}
            fill={INK}
            fillOpacity={0.72}
            stroke={INK}
            strokeWidth={8}
          />
        </g>
      </svg>
      <TextLines x={550} y={308} width={260} count={17} />
      <TextLines x={50} y={690} width={230} count={8} />
      <TextLines x={315} y={690} width={230} count={8} />
      <TextLines x={580} y={690} width={230} count={8} />
    </svg>
    <div
      style={{
        position: 'absolute',
        top: 88,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: serifFontFamily,
        fontWeight: 700,
        fontSize: 106,
        lineHeight: 1.4,
        color: '#1d170d',
        opacity: headline,
        scale: 1.25 - 0.25 * headline,
      }}
    >
      {children}
    </div>
  </div>
)
