import { Flower2 } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionRail } from '@/components/companion/CompanionRail'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { Badge } from '@/components/ui/badge'
import { usePageTitle } from '@/hooks/usePageTitle'
import { GROWTH_STAGES } from '@/lib/growth'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'

export function GrowthPage() {
  usePageTitle('成长')
  const { growth } = useSoulpet()
  const currentLevel = Math.min(Math.max(growth.level, 1), GROWTH_STAGES.length)

  return (
    <PageTransition className='page page--growth'>
      <div className='page-glow page-glow--sun' aria-hidden='true' />
      <div className='shell-container page-shell'>
        <PageIntro
          chapter='04'
          kicker='A GARDEN OF DAYS'
          titleId='growth-title'
          title={
            <>
              你们一起长出的<span>春天</span>。
            </>
          }
          lead='成长不是一条必须向上的曲线。它更像一株慢慢舒展的植物：有时长叶，有时只是安静地休息。'
          aside={
            <p className='page-intro__aside-note'>
              “不用每天都开花。今天的你，只要还在这里，就已经很好了。”
              <span>岛屿便笺</span>
            </p>
          }
        />

        <div className='content-split'>
          <CompanionRail />

          <div className='growth-content'>
            <section className='growth-hero' aria-labelledby='growth-level-title'>
              <div className='growth-hero__copy'>
                <p className='eyebrow'>CURRENT CHAPTER</p>
                <p className='growth-hero__level'>
                  <span>Lv.</span>
                  <strong>{String(growth.level).padStart(2, '0')}</strong>
                </p>
                <h2 className='growth-hero__name' id='growth-level-title'>
                  {growth.stageName}
                </h2>
                <p className='growth-hero__note'>{growth.stageNote}</p>
              </div>

              <div className='growth-progress'>
                <div className='growth-progress__top'>
                  <span>这一章的成长值</span>
                  <strong>
                    {growth.xpInLevel} <small>/ {growth.xpPerLevel}</small>
                  </strong>
                </div>
                <div
                  className='growth-progress__bar'
                  role='progressbar'
                  aria-label='当前阶段的成长值进度'
                  aria-valuemin={0}
                  aria-valuemax={growth.xpPerLevel}
                  aria-valuenow={growth.xpInLevel}
                >
                  <i style={{ width: `${growth.progress * 100}%` }} />
                </div>
                <p>
                  {growth.nextStageName
                    ? `再积攒 ${growth.xpToNextLevel} 点成长值，就会遇见「${growth.nextStageName}」。`
                    : '五个阶段都已经点亮。接下来的每一天，都算是这片花园额外的花开。'}
                </p>
              </div>
            </section>

            <section className='growth-trellis-section' aria-labelledby='growth-stages-title'>
              <div className='growth-section-head'>
                <p className='eyebrow'>THE GROWING TRELLIS</p>
                <h2 id='growth-stages-title'>一根慢慢长大的藤</h2>
              </div>
              <ol className='growth-trellis'>
                {GROWTH_STAGES.map((stage) => {
                  const state =
                    stage.level < currentLevel
                      ? 'passed'
                      : stage.level === currentLevel
                        ? 'current'
                        : 'future'
                  return (
                    <li
                      key={stage.level}
                      className={`growth-stage is-${state}`}
                      aria-current={state === 'current' ? 'step' : undefined}
                    >
                      <span className='growth-stage__no' aria-hidden='true'>
                        {String(stage.level).padStart(2, '0')}
                      </span>
                      <span className='growth-stage__node' aria-hidden='true'>
                        <Flower2 />
                      </span>
                      <span className='growth-stage__copy'>
                        <span className='growth-stage__name'>{stage.name}</span>
                        <span className='growth-stage__note'>{stage.note}</span>
                      </span>
                      {state === 'current' ? (
                        <Badge variant='soft' className='growth-stage__badge'>
                          此刻
                        </Badge>
                      ) : null}
                    </li>
                  )
                })}
              </ol>
            </section>

            <dl className='growth-stats'>
              <div>
                <dt>收好的信</dt>
                <dd>
                  {growth.entriesCount}
                  <small> 封</small>
                </dd>
              </div>
              <div>
                <dt>有心情的日子</dt>
                <dd>
                  {growth.moodDays}
                  <small> 天</small>
                </dd>
              </div>
              <div>
                <dt>连续记录</dt>
                <dd>
                  {growth.streak}
                  <small> 天</small>
                </dd>
              </div>
            </dl>

            <section className='growth-week' aria-labelledby='growth-week-title'>
              <div className='growth-section-head'>
                <p className='eyebrow'>SEVEN TIDES</p>
                <h2 id='growth-week-title'>最近七天的潮汐</h2>
              </div>

              <ol className='tide-row'>
                {growth.week.map((day) => {
                  const definition = getMoodDefinition(day.mood)
                  return (
                    <li
                      key={day.key}
                      className={`tide-day${day.isToday ? ' is-today' : ''}${
                        day.hasEntry ? ' has-entry' : ''
                      }`}
                      style={definition ? moodCssVars(definition) : undefined}
                    >
                      <span className='tide-day__weekday'>{day.weekday}</span>
                      <span className='tide-day__bloom' aria-hidden='true'>
                        {definition ? (
                          <MoodGlyph glyph={definition.glyph} />
                        ) : (
                          <span className='tide-day__empty' />
                        )}
                      </span>
                      <span className='tide-day__date'>{day.dateLabel}</span>
                      <span className='tide-day__flags'>
                        {day.hasEntry ? '有信' : '\u00a0'}
                        {definition ? <span className='sr-only'>，{definition.id}</span> : null}
                      </span>
                    </li>
                  )
                })}
              </ol>

              <p className='growth-week__legend'>
                心情花印来自你每天的记录；浅色花瓣表示那天还没有落笔。
              </p>
            </section>

            <p className='growth-formula'>
              每一封信 +12 成长值，每一个有心情的日子 +4，每累计 100 成长值升一级。所有数字都只从这台设备里真实的记录推导出来。
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
