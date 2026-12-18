import { useState } from 'react'
import { useSoulpet } from '@/app/useSoulpet'
import { MOODS, moodCssVars } from '@/lib/moods'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'
import { MoodGlyph } from './MoodGlyph'

interface MoodPickerProps {
  variant?: 'tide' | 'paper'
  title?: string
  className?: string
}

/**
 * 今日情绪选择。
 * - tide：首页的「潮位管」，选中的情绪会让水位升起并发出微光。
 * - paper：信纸上的五枚心情印章，用于独立日记页。
 */
export function MoodPicker({ variant = 'tide', title, className }: MoodPickerProps) {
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

          if (variant === 'tide') {
            return (
              <button
                key={mood.id}
                type='button'
                className={cn('tide-pick', selected && 'is-active')}
                style={moodCssVars(mood)}
                aria-pressed={selected}
                aria-label={`今天的${mood.id}${selected ? '，已选中' : ''}`}
                onClick={() => handleSelect(mood.id)}
              >
                <span className='tide-pick__tube' aria-hidden='true'>
                  <span className='tide-pick__water' />
                  <span className='tide-pick__glyph'>
                    <MoodGlyph glyph={mood.glyph} />
                  </span>
                </span>
                <span className='tide-pick__name'>{mood.id}</span>
                <span className='tide-pick__en'>{mood.en}</span>
              </button>
            )
          }

          return (
            <button
              key={mood.id}
              type='button'
              className={cn('paper-stamp', selected && 'is-active')}
              style={moodCssVars(mood)}
              aria-pressed={selected}
              aria-label={`今天的${mood.id}${selected ? '，已选中' : ''}`}
              onClick={() => handleSelect(mood.id)}
            >
              <span className='paper-stamp__disc' aria-hidden='true'>
                <MoodGlyph glyph={mood.glyph} />
              </span>
              <span className='paper-stamp__name'>{mood.id}</span>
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
