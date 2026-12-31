import { Interactive } from 'remotion'

import { serifFontFamily } from './font'

type YearProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const YearInner: React.FC<YearProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 118,
      left: 64,
      fontSize: 66,
      lineHeight: 1.2,
      whiteSpace: 'pre-line',
      fontFamily: serifFontFamily,
      fontWeight: 700,
      color: '#ffffff',
      textShadow: '0 3px 6px rgba(0,0,0,0.9), 0 0 22px rgba(0,0,0,0.75)',
      ...style,
    }}
  >
    {children}
  </div>
)

/** 左上の年号。 */
export const Year = Interactive.create({
  Component: YearInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
