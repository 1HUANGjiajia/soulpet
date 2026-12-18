import { useState } from 'react'
import { useSoulpet } from '@/app/useSoulpet'
import { MOODS, moodCssVars } from '@/lib/moods'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'
import { MoodGlyph } from './MoodGlyph'

const PETALS = [0, 72, 144, 216, 288]
const BACK_PETALS = [36, 108, 180, 252, 324]

interface MoodPickerProps {
  variant?: 'hero' | 'paper'
  title?: string
  className?: string
}

export function MoodPicker({ variant = 'hero', title, className }: MoodPickerProps) {
  const { todayMood, selectMood } = useSoulpet()
  const [error, setError] = useState<string | null>(null)

  const handleSelect = (mood: MoodId) => {
    setError(null)
    const result = selectMood(mood)
    if (!result.ok) setError(result.message)
  }

  return (
    <div className={cn('mood-picker', `mood-picker--${variant}`, className)}>
      {title ? <p className='mood-picker__title'>{title}</p> : null}

      <div className='mood-picker__list' role='group' aria-label='选择今天的心情'>
        {MOODS.map((mood) => {
          const selected = todayMood === mood.id
          return (
            <button
              key={mood.id}
              type='button'
              className={cn('mood-bloom', selected && 'is-active')}
              style={moodCssVars(mood)}
              aria-pressed={selected}
              aria-label={`今天的${mood.id}${selected ? '，已选中' : ''}`}
              onClick={() => handleSelect(mood.id)}
            >
              <span className='mood-bloom__flower' aria-hidden='true'>
                <svg className='mood-bloom__petals' viewBox='0 0 80 80'>
                  {BACK_PETALS.map((angle) => (
                    <ellipse
                      key={`back-${angle}`}
                      className='mood-bloom__petal mood-bloom__petal--back'
                      cx='40'
                      cy='22'
                      rx='10'
                      ry='17'
                      transform={`rotate(${angle} 40 40)`}
                    />
                  ))}
                  {PETALS.map((angle) => (
                    <ellipse
                      key={`front-${angle}`}
                      className='mood-bloom__petal mood-bloom__petal--front'
                      cx='40'
                      cy='24'
                      rx='8.5'
                      ry='15'
                      transform={`rotate(${angle} 40 40)`}
                    />
                  ))}
                </svg>
                <span className='mood-bloom__icon'>
                  <MoodGlyph glyph={mood.glyph} />
                </span>
              </span>
              <span className='mood-bloom__name'>{mood.id}</span>
              <span className='mood-bloom__en'>{mood.en}</span>
            </button>
          )
        })}
      </div>

      <p className='mood-picker__status' aria-live='polite'>
        {todayMood
          ? `已收好今天的${todayMood}。想换一种，也可以随时点别的。`
          : '还没落笔也没关系，不着急。'}
      </p>
      {error ? (
        <p className='mood-picker__error' role='alert'>
          {error}
        </p>
      ) : null}
    </div>
  )
}
