import type { Asset } from './types'

/**
 * 複数の動画で使い回す素材のカタログ。public/library/ と対応する。
 * 1 本の動画でしか使わない素材はここに載せず、
 * src/compositions/<動画ID>/assets.ts に同じ形で書く。
 *
 * 記入例:
 *   {
 *     kind: 'video',
 *     file: 'library/video/typing-hands-closeup.mp4',
 *     original: 'library/12345.mov',
 *     description: 'ノート PC で文字を打つ手元のアップ。明るいオフィス、人物の顔なし',
 *     origin: {
 *       type: 'external',
 *       url: 'https://example.com/videos/12345',
 *       license: 'Example License（商用可・クレジット不要）',
 *     },
 *     width: 3840,
 *     height: 2160,
 *     durationInSeconds: 12.4,
 *   },
 */
export const assets: readonly Asset[] = []
