import type { CSSProperties } from 'react'
import type { MoodId, PetAction } from '@/types'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import { PET_BEHAVIOR_META } from '@/lib/pet'

type PortraitTheme = 'day' | 'dusk'

interface CompanionPortraitProps {
  mood: MoodId
  level: number
  theme?: PortraitTheme
  /** 来自 AI 情绪解读的宠物行为；决定云鲸的姿态动画。 */
  action?: PetAction | null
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
 * 随成长等级在脊背上亮起更多星点，并按情绪解读给出的行为做出对应姿态。
 */
export function CompanionPortrait({
  mood,
  level,
  theme = 'dusk',
  action = null,
  className,
}: CompanionPortraitProps) {
  const moodDefinition = getMoodDefinition(mood)
  const stars = Math.min(Math.max(level, 1), STAR_POINTS.length)
  const style = moodDefinition ? (moodCssVars(moodDefinition) as CSSProperties) : undefined
  const behavior = action ? PET_BEHAVIOR_META[action] : null
  const classNames = [
    'companion-portrait',
    `companion-portrait--${theme}`,
    behavior ? `companion-portrait--motion-${behavior.motion}` : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classNames}
      style={style}
      role='img'
      data-action={behavior?.action ?? undefined}
      aria-label={`云鲸信使棉花糖正浮在月潮上空，此刻的心情是${moodDefinition?.id ?? '平静'}，已经亮起 ${stars} 颗星${behavior ? `，正在${behavior.action}` : ''}。`}
    >
      <img
        className='companion-portrait__art'
        src='/art/companion-whale.webp'
        alt=''
        draggable={false}
        decoding='async'
      />
      <span className='companion-portrait__aura' aria-hidden='true' />
      <span className='companion-portrait__ripple' aria-hidden='true' />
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
