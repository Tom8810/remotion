import { Interactive } from 'remotion'

import { serifFontFamily } from './font'

type CaptionProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const CaptionInner: React.FC<CaptionProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 1420,
      left: 60,
      right: 60,
      textAlign: 'center',
      fontSize: 58,
      lineHeight: 1.35,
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

/** 下部の補足。絵コンテの「下」。 */
export const Caption = Interactive.create({
  Component: CaptionInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
