import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Anchor,
  ArrowUpRight,
  Eye,
  Lock,
  MailOpen,
  PenLine,
  Sparkles,
  Star,
} from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionRail } from '@/components/companion/CompanionRail'
import { TideWeek } from '@/components/growth/TideWeek'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { DisplayText } from '@/components/ui/display-text'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatEntryDate } from '@/lib/date'
import { buildSharedMilestones } from '@/lib/experiences'
import type { MilestoneIcon } from '@/lib/experiences'
import { GROWTH_STAGES } from '@/lib/growth'
import { getMoodDefinition } from '@/lib/moods'
import { buildPetBehaviorUnlocks, PET_STATE_META } from '@/lib/petBehavior'

function MilestoneGlyph({ icon }: { icon: MilestoneIcon }) {
  if (icon === 'letter') return <PenLine aria-hidden='true' />
  if (icon === 'reading') return <Eye aria-hidden='true' />
  if (icon === 'memory') return <Anchor aria-hidden='true' />
  if (icon === 'echo') return <MailOpen aria-hidden='true' />
  return <Star aria-hidden='true' />
}

export function GrowthPage() {
  usePageTitle('成长')
  const { growth, entries, echoes, analyses, memories, interactions, unlocks, petState, petBehavior } =
    useSoulpet()
  const currentLevel = Math.min(Math.max(growth.level, 1), GROWTH_STAGES.length)

  const milestones = useMemo(
    () => buildSharedMilestones({ entries, echoes, analyses, memories }),
    [entries, echoes, analyses, memories],
  )
  const petBehaviorUnlocks = useMemo(
    () => buildPetBehaviorUnlocks(growth.level),
    [growth.level],
  )
  const moodDefinition = getMoodDefinition(petState.currentMood)
  const recentEmotion = petState.recentEmotion
  const latestMemory = memories[0] ?? null
  const achievedCount = milestones.filter((item) => item.achieved).length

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

              <dl className='growth-stats growth-stats--four'>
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
                <div>
                  <dt>被记住的事</dt>
                  <dd>
                    {memories.length}
                    <small> 件</small>
                  </dd>
                </div>
              </dl>

              <section className='growth-pet' aria-labelledby='growth-pet-title'>
                <div className='growth-section-head'>
                  <p className='kicker'>
                    小岛上的棉花糖 <em>on the isle</em>
                  </p>
                  <h2 id='growth-pet-title'>
                    <DisplayText text='它记得你们一起做过的事' />
                  </h2>
                  <p className='growth-section-lead'>
                    亲密度只从真实的摸摸、泡泡、聊天、日记和一起休息里长出来；它只增不减，不会因为断签或停一停而扣除。现在你们的亲密度是{' '}
                    {petState.intimacy}。
                  </p>
                </div>

                <div className='growth-pet__panel'>
                  <dl className='growth-pet__stats'>
                    <div>
                      <dt>此刻心情</dt>
                      <dd>
                        {moodDefinition ? <MoodGlyph glyph={moodDefinition.glyph} /> : null}
                        {petState.currentMood}
                      </dd>
                    </div>
                    <div>
                      <dt>当前行为</dt>
                      <dd>{PET_STATE_META[petBehavior.behavior].label}</dd>
                    </div>
                    <div>
                      <dt>亲密度</dt>
                      <dd>{petState.intimacy}</dd>
                    </div>
                    <div>
                      <dt>精力</dt>
                      <dd>
                        {Math.round(petState.energy)}
                        <small> / 100</small>
                      </dd>
                    </div>
                    <div>
                      <dt>最近一次被读懂</dt>
                      <dd>
                        {recentEmotion
                          ? `${recentEmotion.primaryEmotion} · ${recentEmotion.emotionIntensity}/5`
                          : '还没有'}
                      </dd>
                    </div>
                    <div>
                      <dt>最近的陪伴需求</dt>
                      <dd>{recentEmotion ? recentEmotion.companionshipNeed : '——'}</dd>
                    </div>
                  </dl>

                  <div className='growth-pet__moments'>
                    <span>摸摸 {petState.interactions.petting} 次</span>
                    <span>泡泡 {petState.interactions.bubble} 个</span>
                    <span>聊天 {petState.interactions.chat} 句</span>
                    <span>一起休息 {petState.interactions.rest} 次</span>
                  </div>

                  <Link to='/pet-space' className='btn btn--moon growth-pet__cta'>
                    去小岛陪它待一会儿
                    <ArrowUpRight aria-hidden='true' />
                  </Link>
                </div>

                <div className='growth-pet__behaviors-head'>
                  <p>行为解锁</p>
                  <span>成长等级越高，它会多会一点陪你玩的方式；已学会的动作不会再收回。</span>
                </div>
                <ul className='growth-pet__behaviors'>
                  {petBehaviorUnlocks.map((item) => (
                    <li
                      key={item.behavior}
                      className={`growth-pet__behavior${item.unlocked ? ' is-unlocked' : ' is-locked'}`}
                    >
                      <strong>{item.label}</strong>
                      <em>{item.en}</em>
                      <span>{item.unlocked ? '已学会' : `成长到 Lv.${item.unlockLevel} 解锁`}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className='growth-milestones' aria-labelledby='growth-milestones-title'>
                <div className='growth-section-head'>
                  <p className='kicker'>
                    共同经历 <em>what we kept</em>
                  </p>
                  <h2 id='growth-milestones-title'>
                    <DisplayText text='被一起记住的小事' />
                  </h2>
                  <p className='growth-section-lead'>
                    已经点亮了 {achievedCount} 个坐标。它们只是发生过的记录，不是必须完成的任务。
                  </p>
                </div>

                <ol className='milestone-list'>
                  {milestones.map((item) => (
                    <li
                      key={item.id}
                      className={`milestone${item.achieved ? ' is-achieved' : ' is-future'}`}
                    >
                      <span className='milestone__glyph' aria-hidden='true'>
                        {item.achieved ? <MilestoneGlyph icon={item.icon} /> : <Lock />}
                      </span>
                      <span className='milestone__copy'>
                        <strong>{item.title}</strong>
                        <span>{item.achieved ? item.note : '还在更远的海面上，等你慢慢游过去。'}</span>
                      </span>
                      <span className='milestone__time'>
                        {item.achievedAt ? formatEntryDate(item.achievedAt) : '未点亮'}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>

              <section className='growth-unlocks' aria-labelledby='growth-unlocks-title'>
                <div className='growth-section-head'>
                  <p className='kicker'>
                    陪伴动作 <em>what you taught me</em>
                  </p>
                  <h2 id='growth-unlocks-title'>
                    <DisplayText text='棉花糖学会的新动作' />
                  </h2>
                  <p className='growth-section-lead'>
                    写下的信、收到的回信、被记住的事都算一次互动，目前一起互动了 {interactions}{' '}
                    次。互动多的时候，它会多学会一点陪你玩的方式；停一停也不会失去什么。
                  </p>
                </div>

                <ul className='unlock-grid'>
                  {unlocks.map((unlock) => (
                    <li
                      key={unlock.id}
                      className={`unlock-tile${unlock.unlocked ? ' is-unlocked' : ' is-locked'}`}
                    >
                      <span className='unlock-tile__spark' aria-hidden='true'>
                        <Sparkles />
                      </span>
                      <strong>{unlock.name}</strong>
                      <em>{unlock.en}</em>
                      <p>{unlock.note}</p>
                      <span className='unlock-tile__state'>
                        {unlock.unlocked ? '已学会' : `还差 ${unlock.missing} 次互动`}
                      </span>
                      {unlock.unlocked ? (
                        <Link to='/' className='unlock-tile__see'>
                          <span>
                            现在去首页
                            <br />
                            能看到它在做什么
                          </span>
                          <ArrowUpRight aria-hidden='true' />
                        </Link>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </section>

              <Link to='/memories' className='growth-memory-link'>
                <span className='growth-memory-link__label'>
                  <Anchor aria-hidden='true' />
                  岛屿记忆收藏
                </span>
                <strong>
                  {latestMemory
                    ? latestMemory.content
                    : '还没有漂流瓶。等棉花糖第一次读懂你，它会在这里替你收好。'}
                </strong>
                <span className='growth-memory-link__cta'>
                  {memories.length > 0 ? `打开 ${memories.length} 只漂流瓶` : '去看看记忆收藏'}
                  <ArrowUpRight aria-hidden='true' />
                </span>
              </Link>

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
                每一封信 +12 成长值，每一个有心情的日子 +4，每累计 100 成长值升一级。所有数字都只从这台设备里真实的记录推导出来；中断记录不会扣除成长值，记忆与陪伴动作只增不减。
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
