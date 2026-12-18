import type { CSSProperties } from 'react'
import type { MoodId } from '@/types'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'

type PortraitTheme = 'day' | 'dusk'

interface CompanionPortraitProps {
  mood: MoodId
  level: number
  theme?: PortraitTheme
  className?: string
}

const STAR_POINTS = [
  { left: '30%', top: '35%', size: 5, delay: '0s' },
  { left: '49%', top: '43%', size: 4, delay: '0.9s' },
  { left: '63%', top: '33%', size: 6, delay: '1.7s' },
  { left: '41%', top: '57%', size: 4, delay: '2.4s' },
  { left: '72%', top: '50%', size: 5, delay: '3.1s' },
]

/**
 * 云鲸信使「棉花糖」的肖像。插画负责气质，CSS 负责让它随心情发光、
 * 随成长等级在脊背上亮起更多星点。
 */
export function CompanionPortrait({
  mood,
  level,
  theme = 'dusk',
  className,
}: CompanionPortraitProps) {
  const moodDefinition = getMoodDefinition(mood)
  const stars = Math.min(Math.max(level, 1), STAR_POINTS.length)
  const style = moodDefinition ? (moodCssVars(moodDefinition) as CSSProperties) : undefined

  return (
    <div
      className={`companion-portrait companion-portrait--${theme}${className ? ` ${className}` : ''}`}
      style={style}
      role='img'
      aria-label={`云鲸信使棉花糖正浮在月潮上空，此刻的心情是${moodDefinition?.id ?? '平静'}，已经亮起 ${stars} 颗星。`}
    >
      <img
        className='companion-portrait__art'
        src='/art/companion-whale.webp'
        alt=''
        draggable={false}
        decoding='async'
      />
      <span className='companion-portrait__aura' aria-hidden='true' />
      <span className='companion-portrait__stars' aria-hidden='true'>
        {STAR_POINTS.slice(0, stars).map((star, index) => (
          <i
            key={index}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: star.delay,
            }}
          />
        ))}
      </span>
    </div>
  )
}
