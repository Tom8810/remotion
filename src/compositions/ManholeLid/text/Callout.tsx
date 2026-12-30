import { Interactive } from 'remotion'

import { jpFontFamily } from '../../../theme/fonts'

type CalloutProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const CalloutInner: React.FC<CalloutProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      translate: '-50% -50%',
      padding: '8px 22px 12px',
      backgroundColor: '#06243c',
      border: '3px solid rgba(255,255,255,0.9)',
      borderRadius: 13,
      whiteSpace: 'nowrap',
      fontFamily: jpFontFamily,
      fontWeight: 700,
      fontSize: 48,
      lineHeight: 1.25,
      color: '#ffe45c',
      ...style,
    }}
  >
    {children}
  </div>
)

/** 寸法や部位の名前。絵コンテの「引き出し線」のラベル。left / top は中心の位置。 */
export const Callout = Interactive.create({
  Component: CalloutInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
