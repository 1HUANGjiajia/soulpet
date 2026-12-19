import { useEffect, useRef, useState } from 'react'
import type { Variants } from 'motion/react'
import { motion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { TideButton } from '@/components/tide/TideButton'
import { DisplayText } from '@/components/ui/display-text'
import { MOODS, moodCssVars } from '@/lib/moods'
import { loadTideDashboard } from '@/lib/tideDashboard'
import { cn } from '@/lib/utils'

const DASHBOARD_EMPTY_COPY = '这一周还没有记录，慢慢来，岛一直都在。'
const DASHBOARD_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

const dashboardVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.42, ease: DASHBOARD_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: 'easeIn' },
  },
}

/**
 * 数据看板：覆盖在封面之上的独立全屏页面，不改动四步切换。
 * 只读取现有 soulpet-diaries，按本地日期统计最近 7 天；每次打开重新读取。
 */
export function TideDashboard({ onClose }: { onClose: () => void }) {
  const [dashboard] = useState(() => loadTideDashboard())
  const rootRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const data = dashboard.ok ? dashboard.data : null

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    titleRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const node = rootRef.current
      if (!node) return
      const focusable = Array.from(
        node.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (focusable.length === 0) {
        event.preventDefault()
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement

      if (active === titleRef.current || !node.contains(active)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
        return
      }
      if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [onClose])

  return (
    <motion.div
      ref={rootRef}
      className='tide-archive tide-dashboard'
      role='dialog'
      aria-modal='true'
      aria-labelledby='tide-dashboard-title'
      variants={dashboardVariants}
      initial='initial'
      animate='animate'
      exit='exit'
    >
      <div className='tide-archive__inner'>
        <header className='tide-archive__head'>
          <h1
            ref={titleRef}
            className='tide-archive__title'
            id='tide-dashboard-title'
            tabIndex={-1}
          >
            <DisplayText text='数据看板' />
          </h1>

          <TideButton
            className='btn btn--glass btn--sm tide-archive__back'
            onClick={onClose}
          >
            <ArrowLeft aria-hidden='true' />
            返回封面
          </TideButton>
        </header>

        {dashboard.ok && data ? (
          <>
            <p className='tide-dashboard__range'>
              <span>最近 7 天（含今天）</span>
              <i aria-hidden='true' />
              <span>{data.rangeLabel}</span>
            </p>

            <section className='tide-dashboard__stats' aria-label='最近 7 天概览'>
              <div className='tide-dashboard__stat'>
                <span className='tide-dashboard__stat-label'>本周信件总数</span>
                <strong className='tide-dashboard__stat-value'>
                  {data.total}
                  <small>封</small>
                </strong>
              </div>
              <div className='tide-dashboard__stat'>
                <span className='tide-dashboard__stat-label'>有记录的天数</span>
                <strong className='tide-dashboard__stat-value'>
                  {data.activeDays}
                  <small>天</small>
                </strong>
              </div>
            </section>

            {data.total === 0 ? (
              <p className='tide-archive__empty tide-dashboard__empty' role='status'>
                {DASHBOARD_EMPTY_COPY}
              </p>
            ) : (
              <>
                <section
                  className='tide-dashboard__panel'
                  aria-labelledby='tide-dashboard-moods-title'
                >
                  <h2
                    className='tide-dashboard__section-title'
                    id='tide-dashboard-moods-title'
                  >
                    这一周的情绪
                  </h2>
                  <ul className='tide-dashboard__moods'>
                    {MOODS.map((mood) => (
                      <li
                        key={mood.id}
                        className='tide-dashboard__mood'
                        style={moodCssVars(mood)}
                      >
                        <span
                          className='tide-dashboard__mood-glyph'
                          aria-hidden='true'
                        >
                          <MoodGlyph glyph={mood.glyph} />
                        </span>
                        <span className='tide-dashboard__mood-name'>{mood.id}</span>
                        <strong className='tide-dashboard__mood-count'>
                          {data.moodCounts[mood.id]}
                          <small>次</small>
                        </strong>
                      </li>
                    ))}
                  </ul>
                  {data.moodlessCount > 0 ? (
                    <p className='tide-dashboard__moodless'>
                      未落笔 / 未记录：{data.moodlessCount} 封
                    </p>
                  ) : null}
                </section>

                <section
                  className='tide-dashboard__panel'
                  aria-labelledby='tide-dashboard-days-title'
                >
                  <h2
                    className='tide-dashboard__section-title'
                    id='tide-dashboard-days-title'
                  >
                    最近 7 天的信
                  </h2>
                  <ol className='tide-dashboard__chart'>
                    {data.days.map((day) => (
                      <li
                        key={day.key}
                        className={cn(
                          'tide-dashboard__day',
                          day.isToday && 'is-today',
                        )}
                      >
                        <div className='tide-dashboard__bar-area' aria-hidden='true'>
                          <span
                            className='tide-dashboard__bar'
                            style={
                              day.count > 0
                                ? { height: `${Math.max(day.barPercent, 6)}%` }
                                : undefined
                            }
                          />
                        </div>
                        <span className='tide-dashboard__day-count'>
                          {day.count}
                          <small>封</small>
                        </span>
                        <span className='tide-dashboard__day-weekday'>{day.weekday}</span>
                        <span className='tide-dashboard__day-date'>{day.dateLabel}</span>
                        <span className='sr-only'>
                          {day.fullDateLabel}，{day.count} 封信
                        </span>
                      </li>
                    ))}
                  </ol>
                </section>
              </>
            )}
          </>
        ) : (
          <p className='tide-archive__empty tide-archive__empty--error' role='status'>
            {dashboard.error ?? '这一周的数据暂时读取不到。'}
          </p>
        )}
      </div>
    </motion.div>
  )
}
