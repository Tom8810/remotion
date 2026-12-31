import { Interactive } from 'remotion'

import { serifFontFamily } from './font'

type PlaceNameProps = {
  readonly children: React.ReactNode
  readonly style?: React.CSSProperties
}

const PlaceNameInner: React.FC<PlaceNameProps> = ({ children, style }) => (
  <div
    style={{
      position: 'absolute',
      translate: '-50% -50%',
      fontSize: 58,
      lineHeight: 1.2,
      letterSpacing: '0.06em',
      whiteSpace: 'nowrap',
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

/** 地図の上の国名。left / top は中心の位置で、toScreen() で決める。 */
export const PlaceName = Interactive.create({
  Component: PlaceNameInner,
  layout: 'none',
  schema: { ...Interactive.textSchema, ...Interactive.childrenSchema },
})
