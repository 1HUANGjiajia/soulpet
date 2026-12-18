import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { TideDay } from '@/types'
import { cn } from '@/lib/utils'

interface TideWeekProps {
  days: TideDay[]
  className?: string
}

/** 最近七天的潮汐：每天一枚心情光点，有信的日子下方会有一粒金色潮光。 */
export function TideWeek({ days, className }: TideWeekProps) {
  return (
    <ol className={cn('week-tide', className)}>
      {days.map((day) => {
        const definition = getMoodDefinition(day.mood)
        return (
          <li
            key={day.key}
            className={cn(
              'week-tide__day',
              day.isToday && 'is-today',
              day.hasEntry && 'has-entry',
            )}
            style={definition ? moodCssVars(definition) : undefined}
          >
            <span className='week-tide__weekday'>{day.weekday}</span>
            <span className='week-tide__orb' aria-hidden='true'>
              {definition ? <MoodGlyph glyph={definition.glyph} /> : <i />}
            </span>
            <span className='week-tide__date'>{day.dateLabel}</span>
            <span className='week-tide__mark'>{day.hasEntry ? '有信' : '—'}</span>
            {definition ? <span className='sr-only'>，心情{definition.id}</span> : null}
          </li>
        )
      })}
    </ol>
  )
}
