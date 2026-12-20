import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionPortrait } from '@/components/art/CompanionPortrait'
import {
  MOOD_BY_ID,
  PET_DEFAULT_MOOD,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
  moodCssVars,
} from '@/lib/moods'
import { PET_STATE_META } from '@/lib/petBehavior'

export function CompanionRail() {
  const { todayMood, growth, pet, petState, petBehavior, unlockedActions, freshUnlocks } =
    useSoulpet()
  const mood = getMoodDefinition(todayMood)
  const petMood = petState.currentMood ?? pet?.mood ?? todayMood ?? PET_DEFAULT_MOOD
  const caption = petState.lastPhrase || pet?.message || mood?.caption || PET_NO_MOOD_CAPTION
  const toneDefinition = MOOD_BY_ID[petMood]
  const behaviorLabel = PET_STATE_META[petBehavior.behavior].label

  return (
    <aside
      className='companion-rail'
      aria-label='棉花糖的陪伴状态'
      style={moodCssVars(toneDefinition)}
      data-action={pet?.action ?? undefined}
    >
      <div className='companion-rail__portrait'>
        <CompanionPortrait
          mood={petMood}
          level={growth.level}
          theme='dusk'
          behavior={petBehavior.behavior}
          action={pet?.action ?? null}
          unlocked={unlockedActions}
          fresh={freshUnlocks}
        />
        <span className='companion-rail__shade' aria-hidden='true' />
      </div>

      <div className='companion-rail__body'>
        <p className='companion-rail__kicker'>
          你的同行者 <em>traveling with you</em>
        </p>
        <div className='companion-rail__title'>
          <h2>棉花糖</h2>
          <span className='companion-rail__status'>
            <i aria-hidden='true' />
            正在{behaviorLabel}
          </span>
        </div>
        <p className='companion-rail__role'>云鲸信使 · 脊背上有会亮的星座</p>

        <p className='companion-rail__whisper' aria-live='polite'>
          “{caption}”
        </p>

        <div className='companion-rail__growth'>
          <div className='companion-rail__growth-top'>
            <span>成长值</span>
            <strong>
              {growth.xpInLevel}
              <small> / {growth.xpPerLevel}</small>
            </strong>
          </div>
          <div
            className='meter meter--dark'
            role='progressbar'
            aria-label='棉花糖的成长值'
            aria-valuemin={0}
            aria-valuemax={growth.xpPerLevel}
            aria-valuenow={growth.xpInLevel}
          >
            <i style={{ width: `${growth.progress * 100}%` }} />
          </div>
          <div className='companion-rail__growth-bottom'>
            <span>
              Lv.{growth.level} · {growth.stageName}
            </span>
            <Link to='/' className='companion-rail__back'>
              回到岛上
              <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}
