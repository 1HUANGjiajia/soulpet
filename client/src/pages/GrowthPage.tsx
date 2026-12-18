import { useSoulpet } from '@/app/useSoulpet'
import { CompanionRail } from '@/components/companion/CompanionRail'
import { TideWeek } from '@/components/growth/TideWeek'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { DisplayText } from '@/components/ui/display-text'
import { usePageTitle } from '@/hooks/usePageTitle'
import { GROWTH_STAGES } from '@/lib/growth'

export function GrowthPage() {
  usePageTitle('成长')
  const { growth } = useSoulpet()
  const currentLevel = Math.min(Math.max(growth.level, 1), GROWTH_STAGES.length)

  return (
    <PageTransition className='page page--growth'>
      <PageIntro
        label='一起游过的海域'
        script='the tides we keep'
        titleId='growth-title'
        title={
          <>
            <DisplayText text='你们一起' />
            <br className='page-intro__br' />
            <DisplayText text='游过的海域。' />
          </>
        }
        lead='成长不是一条必须向上的曲线。它更像潮水：有时涨起，有时只是安静地退在远处。'
        aside={
          <p className='page-note'>
            “不用每天都发光。今天的你，只要还在这里，就已经很好了。”
            <span>岛屿便笺</span>
          </p>
        }
      />

      <div className='page-body page-body--dark'>
        <div className='page-body__stars' aria-hidden='true' />
        <div className='shell-container'>
          <div className='content-split content-split--dark'>
            <CompanionRail />

            <div className='growth-content'>
              <section className='growth-hero' aria-labelledby='growth-level-title'>
                <div className='growth-hero__copy'>
                  <p className='kicker'>
                    此刻的海域 <em>current tide</em>
                  </p>
                  <p className='growth-hero__level' aria-label={`等级 ${growth.level}`}>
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
                    <span>这一程的成长值</span>
                    <strong>
                      {growth.xpInLevel} <small>/ {growth.xpPerLevel}</small>
                    </strong>
                  </div>
                  <div
                    className='meter meter--dark growth-progress__bar'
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
                      ? `再积攒 ${growth.xpToNextLevel} 点成长值，就会游进「${growth.nextStageName}」。`
                      : '五个海域都已经点亮。接下来的每一天，都算是月光额外的馈赠。'}
                  </p>
                </div>
              </section>

              <section className='growth-route' aria-labelledby='growth-stages-title'>
                <div className='growth-section-head'>
                  <p className='kicker'>
                    星光经过的五个坐标 <em>the route so far</em>
                  </p>
                  <h2 id='growth-stages-title'>
                    <DisplayText text='一根慢慢亮起的航线' />
                  </h2>
                </div>

                <ol className='growth-route__list'>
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
                        <span className='growth-stage__node' aria-hidden='true'>
                          <i />
                          <span>{String(stage.level).padStart(2, '0')}</span>
                        </span>
                        <span className='growth-stage__copy'>
                          <span className='growth-stage__name'>{stage.name}</span>
                          <span className='growth-stage__note'>{stage.note}</span>
                        </span>
                        {state === 'current' ? (
                          <span className='growth-stage__badge'>此刻</span>
                        ) : state === 'passed' ? (
                          <span className='growth-stage__badge is-passed'>已游过</span>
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
                  <p className='kicker'>
                    最近七天的潮汐 <em>seven tides</em>
                  </p>
                  <h2 id='growth-week-title'>
                    <DisplayText text='潮水记得你来过' />
                  </h2>
                </div>

                <div className='growth-week__panel'>
                  <TideWeek days={growth.week} />
                  <p className='growth-week__legend'>
                    心情光点来自你每天的记录；有信的日子会亮起「有信」；空心潮位表示那天还没有落笔。
                  </p>
                </div>
              </section>

              <p className='growth-formula'>
                每一封信 +12 成长值，每一个有心情的日子 +4，每累计 100 成长值升一级。所有数字都只从这台设备里真实的记录推导出来。
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
