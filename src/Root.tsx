import { Composition } from 'remotion'

import { AlaskaPurchase } from './compositions/AlaskaPurchase/AlaskaPurchase'
import { ManholeLid } from './compositions/ManholeLid/ManholeLid'

/**
 * Studio / CLI から見えるコンポジションの一覧。
 * 新しい動画を追加するときはここに Composition を足す。
 */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ManholeLid"
      component={ManholeLid}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
    <Composition
      id="AlaskaPurchase"
      component={AlaskaPurchase}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
)
