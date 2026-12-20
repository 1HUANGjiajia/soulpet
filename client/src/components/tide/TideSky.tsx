import type { CSSProperties } from 'react'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { TideStep } from '@/lib/tideFlow'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'

interface TideSkyProps {
  visible: boolean
  step: TideStep
  mood: MoodId | null
  softened: boolean
}

interface Star {
  left: number
  top: number
  size: number
  opacity: number
  duration: number
  delay: number
  bright?: boolean
}

const STARS: readonly Star[] = [
  { left: 5, top: 14, size: 2.2, opacity: 0.5, duration: 7.2, delay: 0.2, bright: true },
  { left: 11, top: 32, size: 1.6, opacity: 0.38, duration: 8.4, delay: 1.5 },
  { left: 18, top: 9, size: 1.4, opacity: 0.32, duration: 6.8, delay: 2.8 },
  { left: 24, top: 47, size: 2, opacity: 0.42, duration: 9, delay: 0.8 },
  { left: 31, top: 22, size: 1.5, opacity: 0.36, duration: 7.6, delay: 2.1 },
  { left: 38, top: 64, size: 1.8, opacity: 0.34, duration: 8.8, delay: 1.1 },
  { left: 45, top: 12, size: 1.4, opacity: 0.4, duration: 6.5, delay: 3.2 },
  { left: 51, top: 34, size: 1.6, opacity: 0.28, duration: 9.5, delay: 2.4 },
  { left: 58, top: 8, size: 2.4, opacity: 0.5, duration: 7.7, delay: 0.5, bright: true },
  { left: 64, top: 26, size: 1.5, opacity: 0.34, duration: 8.1, delay: 1.7 },
  { left: 71, top: 42, size: 2, opacity: 0.4, duration: 9.3, delay: 3.5 },
  { left: 78, top: 14, size: 1.6, opacity: 0.36, duration: 7.2, delay: 2.9 },
  { left: 85, top: 30, size: 2.2, opacity: 0.46, duration: 8.6, delay: 0.6, bright: true },
  { left: 92, top: 18, size: 1.4, opacity: 0.32, duration: 6.9, delay: 1.2 },
  { left: 95, top: 46, size: 1.8, opacity: 0.36, duration: 9.1, delay: 3.1 },
  { left: 9, top: 58, size: 1.5, opacity: 0.3, duration: 8.2, delay: 2.2 },
  { left: 16, top: 73, size: 2, opacity: 0.34, duration: 7.4, delay: 1.4 },
  { left: 27, top: 86, size: 1.4, opacity: 0.28, duration: 9.2, delay: 2.7 },
  { left: 36, top: 52, size: 1.3, opacity: 0.24, duration: 6.6, delay: 3.8 },
  { left: 47, top: 78, size: 1.9, opacity: 0.32, duration: 8.5, delay: 0.9 },
  { left: 56, top: 60, size: 1.4, opacity: 0.26, duration: 7.9, delay: 2 },
  { left: 69, top: 82, size: 1.8, opacity: 0.3, duration: 9, delay: 1.8 },
  { left: 82, top: 68, size: 1.5, opacity: 0.26, duration: 6.7, delay: 3.4 },
  { left: 91, top: 86, size: 2.1, opacity: 0.36, duration: 8.3, delay: 0.7 },
  { left: 40, top: 38, size: 1.2, opacity: 0.22, duration: 10.4, delay: 2.5 },
  { left: 62, top: 42, size: 1.2, opacity: 0.22, duration: 11, delay: 1.3 },
  { left: 73, top: 58, size: 1.3, opacity: 0.22, duration: 9.8, delay: 3 },
  { left: 20, top: 22, size: 1.2, opacity: 0.22, duration: 10.1, delay: 1.1 },
  { left: 88, top: 54, size: 1.2, opacity: 0.2, duration: 11.5, delay: 2.6 },
]

/**
 * 内页共用的夜海底层：星光、薄云月晕、海平线和跟随鼠标的微光。
 * 固定在视口里，页面切换时保持连续；它只作用于背景，白鲸图片不在这里，也不会动。
 */
export function TideSky({ visible, step, mood, softened }: TideSkyProps) {
  const moodDefinition = getMoodDefinition(mood)
  const skyStyle = moodDefinition ? (moodCssVars(moodDefinition) as CSSProperties) : undefined

  return (
    <div
      className={cn(
        'tide-sky',
        visible && 'is-visible',
        softened && 'is-softened',
        moodDefinition && 'has-mood',
      )}
      data-step={step}
      style={skyStyle}
      aria-hidden='true'
    >
      <div className='tide-sky__base' />
      <div className='tide-sky__moon' />
      <div className='tide-sky__mood-glow' />
      <div className='tide-sky__stars'>
        {STARS.map((star, index) => (
          <i
            key={index}
            className={cn('tide-sky__star', star.bright && 'is-bright')}
            style={
              {
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: star.size,
                height: star.size,
                '--star-opacity': star.opacity,
                '--twinkle-duration': `${star.duration}s`,
                '--twinkle-delay': `${star.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className='tide-sky__gleam' />
      <div className='tide-sky__sea'>
        <span className='tide-sky__reflection' />
      </div>
    </div>
  )
}
