import { Interactive } from 'remotion'

import { jpFontFamily } from '../../../theme/fonts'

type NoteProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const NoteInner: React.FC<NoteProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      top: 1535,
      left: 80,
      right: 80,
      textAlign: 'center',
      fontFamily: jpFontFamily,
      fontWeight: 700,
      fontSize: 40,
      lineHeight: 1.3,
      color: '#ffffff',
      textShadow: '0 2px 5px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.6)',
      ...style,
    }}
  >
    {children}
  </div>
)

/** 小さな注記。絵コンテの「注」。仮定や数字の説明に使う。 */
export const Note = Interactive.create({
  Component: NoteInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
