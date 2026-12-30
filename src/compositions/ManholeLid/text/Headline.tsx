import { Interactive } from 'remotion'

import { jpFontFamily } from '../../../theme/fonts'

type HeadlineProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const HeadlineInner: React.FC<HeadlineProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 175,
      left: 80,
      right: 80,
      textAlign: 'center',
      whiteSpace: 'pre-line',
      fontFamily: jpFontFamily,
      fontWeight: 700,
      fontSize: 68,
      lineHeight: 1.3,
      color: '#ffffff',
      textShadow: '0 3px 6px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.75)',
      ...style,
    }}
  >
    {children}
  </div>
)

/** 上部の見出し。絵コンテの【見出し】。 */
export const Headline = Interactive.create({
  Component: HeadlineInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
