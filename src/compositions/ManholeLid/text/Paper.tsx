import { Interactive } from 'remotion'

import { jpFontFamily } from '../../../theme/fonts'

type PaperProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const PaperInner: React.FC<PaperProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 160,
      left: '50%',
      translate: '-50% 0',
      rotate: '-1.5deg',
      padding: '22px 44px 28px',
      backgroundColor: '#f0eacc',
      border: '3px solid #cfc59a',
      boxShadow: 'inset 0 0 0 7px #f8f3dc, 0 10px 22px rgba(0,0,0,0.4)',
      whiteSpace: 'nowrap',
      fontFamily: jpFontFamily,
      fontWeight: 700,
      fontSize: 68,
      lineHeight: 1.3,
      color: '#111111',
      ...style,
    }}
  >
    {children}
    <div
      style={{
        position: 'absolute',
        top: -22,
        right: 14,
        width: 46,
        height: 46,
        borderRadius: '50%',
        background:
          'radial-gradient(circle at 35% 30%, #ff9a8c 0%, #d81e1e 38%, #8c0d0d 100%)',
        boxShadow: '-4px 9px 8px rgba(0,0,0,0.4)',
      }}
    />
  </div>
)

/** ピンで留めた紙。絵コンテの【紙】。動画の中心になる問いに 1 回だけ使う。 */
export const Paper = Interactive.create({
  Component: PaperInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
