import { Interactive } from 'remotion'

import { serifFontFamily } from './font'

type HeadlineProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const HeadlineInner: React.FC<HeadlineProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 230,
      left: 60,
      right: 60,
      textAlign: 'center',
      fontSize: 88,
      lineHeight: 1.3,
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

/** 上部の見出し。絵コンテの「上」。 */
export const Headline = Interactive.create({
  Component: HeadlineInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
