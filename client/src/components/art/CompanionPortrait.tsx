import type { CSSProperties } from 'react'
import type { MoodId, PetAction, PetBehavior } from '@/types'
import type { UnlockId } from '@/lib/experiences'
import { COMPANION_UNLOCKS } from '@/lib/experiences'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import {
  mapActionToBehavior,
  PET_STATE_META,
  resolveUnlockedBehavior,
} from '@/lib/petBehavior'
import { PetCharacter } from './PetCharacter'

type PortraitTheme = 'day' | 'dusk'

interface CompanionPortraitProps {
  mood: MoodId
  level: number
  theme?: PortraitTheme
  /** 来自运行时行为控制器的动作；首页、回信面板与宠物空间共用同一个值。 */
  behavior?: PetBehavior | null
  /** 兼容旧调用方：仅有旧 AI 行为记录、没有运行时行为时，用它推导初始行为。 */
  action?: PetAction | null
  /** 已经学会的陪伴动作；未解锁的不渲染，解锁后会在肖像上多出一层对应的小细节。 */
  unlocked?: readonly UnlockId[]
  /** 刚学会、还没播过首次展示动效的动作；只播放一次，之后回到常驻的小细节。 */
  fresh?: readonly UnlockId[]
  className?: string
}

const STAR_POINTS = [
  { left: '30%', top: '35%', size: 5, delay: '0s' },
  { left: '49%', top: '43%', size: 4, delay: '0.9s' },
  { left: '63%', top: '33%', size: 6, delay: '1.7s' },
  { left: '41%', top: '57%', size: 4, delay: '2.4s' },
  { left: '72%', top: '50%', size: 5, delay: '3.1s' },
]

/** 解锁动作在肖像上的具体表现（供 aria-label 与「已学会」说明共用）。 */
const UNLOCK_VISUALS: Record<UnlockId, string> = {
  bubbles: '气泡',
  near: '靠得更近的光晕',
  leap: '月光浪花',
  orbit: '环绕的星轨',
  bottle: '漂流瓶',
}

/**
 * 云鲸信使「棉花糖」的肖像。
 * 角色本身由 PetCharacter 的 SVG 分层图层绘制；这里负责肖像容器、心情色、
 * 成长等级带来的星点，以及已经学会的陪伴动作小细节。
 */
export function CompanionPortrait({
  mood,
  level,
  theme = 'dusk',
  behavior = null,
  action = null,
  unlocked = [],
  fresh = [],
  className,
}: CompanionPortraitProps) {
  const moodDefinition = getMoodDefinition(mood)
  const stars = Math.min(Math.max(level, 1), STAR_POINTS.length)
  const style = moodDefinition ? (moodCssVars(moodDefinition) as CSSProperties) : undefined
  const fallbackBehavior = action ? mapActionToBehavior(action, mood) : 'idle'
  const resolvedBehavior =
    behavior ?? resolveUnlockedBehavior(fallbackBehavior, Math.max(level, 1))
  const behaviorMeta = PET_STATE_META[resolvedBehavior]
  const unlockedSet = new Set(unlocked)
  const freshSet = new Set(fresh.filter((id) => unlockedSet.has(id)))
  const learned = COMPANION_UNLOCKS.filter((unlock) => unlockedSet.has(unlock.id))
  const learnedVisuals = learned.map((unlock) => UNLOCK_VISUALS[unlock.id])
  const classNames = [
    'companion-portrait',
    `companion-portrait--${theme}`,
    `companion-portrait--behavior-${resolvedBehavior}`,
    ...learned.map((unlock) => `companion-portrait--unlock-${unlock.id}`),
    ...learned
      .filter((unlock) => freshSet.has(unlock.id))
      .map((unlock) => `companion-portrait--fresh-${unlock.id}`),
    className || '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={classNames}
      style={style}
      role='img'
      data-behavior={resolvedBehavior}
      data-action={action ?? undefined}
      data-unlocked={learned.length > 0 ? learned.map((unlock) => unlock.id).join(' ') : undefined}
      data-fresh={freshSet.size > 0 ? Array.from(freshSet).join(' ') : undefined}
      aria-label={`云鲸信使棉花糖正浮在月潮上空，此刻的心情是${moodDefinition?.id ?? '平静'}，已经亮起 ${stars} 颗星，正在${behaviorMeta.label}${
        learnedVisuals.length > 0 ? `，身边有${learnedVisuals.join('、')}` : ''
      }。`}
    >
      <PetCharacter behavior={resolvedBehavior} fit='slice' />

      {unlockedSet.has('orbit') ? (
        <span className='companion-portrait__orbit' aria-hidden='true'>
          <i />
          <i />
        </span>
      ) : null}
      {unlockedSet.has('bubbles') ? (
        <span className='companion-portrait__bubbles' aria-hidden='true'>
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : null}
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
      {unlockedSet.has('bottle') ? (
        <span className='companion-portrait__bottle' aria-hidden='true'>
          <svg viewBox='0 0 24 40' focusable='false'>
            <path
              d='M9 9.2V5.4c0-.9-.6-1.2-.6-1.9 0-.8.7-1.3 1.5-1.3h4.2c.8 0 1.5.5 1.5 1.3 0 .7-.6 1-.6 1.9v3.8c0 1.6 3.2 3.6 3.2 7.2v17.3a3.3 3.3 0 0 1-3.3 3.3H9.1a3.3 3.3 0 0 1-3.3-3.3V16.4c0-3.6 3.2-5.6 3.2-7.2Z'
              fill='rgba(143,199,188,0.16)'
              stroke='currentColor'
              strokeWidth='1.25'
              strokeLinejoin='round'
            />
            <rect x='8.4' y='2.8' width='7.2' height='2.6' rx='1' fill='currentColor' opacity='0.55' />
            <rect
              x='8.2'
              y='20.4'
              width='7.6'
              height='11'
              rx='1.4'
              fill='rgba(240,208,154,0.34)'
              stroke='rgba(240,208,154,0.65)'
              strokeWidth='0.9'
            />
            <circle cx='12' cy='15.2' r='1.15' fill='#f0d09a' />
          </svg>
        </span>
      ) : null}
    </div>
  )
}
