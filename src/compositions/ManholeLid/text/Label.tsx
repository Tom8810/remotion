import { Interactive } from 'remotion'

import { jpFontFamily } from '../../../theme/fonts'

type LabelProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const LabelInner: React.FC<LabelProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 1390,
      left: '50%',
      translate: '-50% 0',
      padding: '14px 30px 18px',
      border: '3px solid rgba(255,255,255,0.9)',
      borderRadius: 16,
      boxShadow: '0 6px 16px rgba(0,0,0,0.35)',
      whiteSpace: 'nowrap',
      fontFamily: jpFontFamily,
      fontWeight: 700,
      fontSize: 55,
      lineHeight: 1.25,
      color: '#ffffff',
      ...style,
    }}
  >
    {children}
  </div>
)

/**
 * 下部のラベル。絵コンテの【紺】【緑】【赤】。色は呼び出し側で決める。
 * 紺 #06243c / 緑 #0c6048 / 赤 #ba2430
 */
export const Label = Interactive.create({
  Component: LabelInner,
  layout: 'none',
  schema: {
    ...Interactive.textSchema,
    ...Interactive.backgroundSchema,
    ...Interactive.childrenSchema,
  },
})
