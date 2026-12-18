import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionPortrait } from '@/components/art/CompanionPortrait'
import {
  PET_DEFAULT_MOOD,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
} from '@/lib/moods'

export function CompanionRail() {
  const { todayMood, growth } = useSoulpet()
  const mood = getMoodDefinition(todayMood)
  const petMood = todayMood ?? PET_DEFAULT_MOOD
  const caption = mood?.caption ?? PET_NO_MOOD_CAPTION

  return (
    <aside className='companion-rail' aria-label='棉花糖的陪伴状态'>
      <div className='companion-rail__window'>
        <CompanionPortrait mood={petMood} level={growth.level} />
      </div>

      <div className='companion-rail__content'>
        <div className='companion-rail__meta'>
          <div>
            <p className='eyebrow'>YOUR COMPANION</p>
            <h2 className='companion-rail__name'>
              棉花糖 <span>岛屿信使</span>
            </h2>
          </div>
          <span className='companion-rail__status'>
            <i aria-hidden='true' />
            在花园里
          </span>
        </div>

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
            className='companion-rail__meter'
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
            <Link to='/'>
              回到岛上
              <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}
