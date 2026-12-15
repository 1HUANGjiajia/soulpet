import type { GrowthSummary } from '../../types'
import {
  XP_PER_ENTRY,
  XP_PER_LEVEL,
  XP_PER_MOOD_DAY,
} from '../../lib/growth'
import { MOOD_BY_ID, moodCssVars } from '../../lib/moods'
import { SectionIntro } from '../ui/SectionIntro'
import { Reveal } from '../ui/Reveal'
import { MoodGlyph } from '../mood/MoodGlyph'
import './growth.css'

interface GrowthSectionProps {
  growth: GrowthSummary
}

export function GrowthSection({ growth }: GrowthSectionProps) {
  const ringOffset = 100 - growth.progress * 100

  return (
    <section className="growth" id="growth" aria-labelledby="growth-title">
      <span className="growth__watermark" aria-hidden="true">
        bloom
      </span>

      <div className="container growth__inner">
        <Reveal>
          <SectionIntro
            titleId="growth-title"
            index="03"
            kicker="Tide of growth"
            title={
              <>
                你们一起长大的<span className="accent-coral">痕迹</span>。
              </>
            }
            note={
              <>
                成长值只来自你真实留下的记录：每收好一封手记 +{XP_PER_ENTRY}，每个盖了心情邮戳的日子
                +{XP_PER_MOOD_DAY}。
              </>
            }
          />
        </Reveal>

        <div className="growth__grid">
          <Reveal className="growth__ring-column" delay={0.05}>
            <div className="growth-ring">
              <svg viewBox="0 0 360 360" aria-hidden="true">
                <defs>
                  <linearGradient
                    id="growth-ring-gradient"
                    x1="54"
                    y1="54"
                    x2="306"
                    y2="316"
                    gradientUnits="userSpaceOnUse"
                  >
                    <stop offset="0%" stopColor="#6d9884" />
                    <stop offset="55%" stopColor="#e1a877" />
                    <stop offset="100%" stopColor="#f0d19b" />
                  </linearGradient>
                  <radialGradient id="growth-ring-glow" cx="50%" cy="45%" r="55%">
                    <stop offset="0%" stopColor="#fffaf0" stopOpacity=".8" />
                    <stop offset="70%" stopColor="#f5eddf" stopOpacity=".24" />
                    <stop offset="100%" stopColor="#f5eddf" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <circle
                  cx="180"
                  cy="180"
                  r="167"
                  fill="none"
                  stroke="rgba(30,52,49,.18)"
                  strokeWidth="1"
                  strokeDasharray="1 9"
                />
                {Array.from({ length: 48 }, (_, index) => {
                  const major = index % 6 === 0
                  return (
                    <line
                      key={index}
                      x1="180"
                      y1={major ? 13 : 18}
                      x2="180"
                      y2={major ? 24 : 23}
                      stroke="rgba(30,52,49,.26)"
                      strokeOpacity={major ? 0.55 : 0.22}
                      strokeWidth={major ? 1.4 : 1}
                      transform={`rotate(${index * 7.5} 180 180)`}
                    />
                  )
                })}

                <circle cx="180" cy="180" r="112" fill="url(#growth-ring-glow)" />
                <circle
                  cx="180"
                  cy="180"
                  r="138"
                  fill="none"
                  stroke="rgba(30,52,49,.1)"
                  strokeWidth="10"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="138"
                  fill="none"
                  stroke="url(#growth-ring-gradient)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 180 180)"
                />
                <circle
                  cx="180"
                  cy="180"
                  r="120"
                  fill="none"
                  stroke="rgba(30,52,49,.1)"
                  strokeWidth="1"
                />
              </svg>

              <div className="growth-ring__center">
                <span className="growth-ring__eyebrow">LEVEL</span>
                <span className="growth-ring__level">
                  {String(growth.level).padStart(2, '0')}
                </span>
                <span className="growth-ring__value">
                  成长值 {growth.xpInLevel} / {growth.xpPerLevel}
                </span>
              </div>
            </div>

            <div className="growth__stage">
              <p className="growth__stage-kicker">当前阶段</p>
              <h3>{growth.stageName}</h3>
              <p>{growth.stageNote}</p>
              <p className="growth__next">
                {growth.nextStageName
                  ? `再积累 ${growth.xpToNextLevel} 点成长值，就会进入「${growth.nextStageName}」。`
                  : '你们已经抵达星海的灯塔。接下来的每一封信，都会让灯塔更亮一点。'}
              </p>
            </div>
          </Reveal>

          <Reveal className="growth__details" delay={0.12}>
            <div className="growth-metrics">
              <div className="growth-metric">
                <span className="growth-metric__value">{growth.entriesCount}</span>
                <span className="growth-metric__label">封手记</span>
              </div>
              <div className="growth-metric">
                <span className="growth-metric__value">{growth.moodDays}</span>
                <span className="growth-metric__label">天心情潮汐</span>
              </div>
              <div className="growth-metric">
                <span className="growth-metric__value">{growth.streak}</span>
                <span className="growth-metric__label">天连续相伴</span>
              </div>
            </div>

            <div className="growth-week">
              <div className="growth-week__head">
                <h3>近七日潮汐</h3>
                <span>真实记录</span>
              </div>

              <ol className="tide-week" aria-label="近七日心情与手记记录">
                {growth.week.map((day) => {
                  const moodDefinition = day.mood ? MOOD_BY_ID[day.mood] : null
                  return (
                    <li
                      key={day.key}
                      className={`tide-day${day.isToday ? ' is-today' : ''}${
                        moodDefinition ? ' has-mood' : ''
                      }${day.hasEntry ? ' has-entry' : ''}`}
                      style={moodDefinition ? moodCssVars(moodDefinition) : undefined}
                    >
                      <span className="tide-day__weekday">{day.weekday}</span>
                      <span className="tide-day__dot" aria-hidden="true">
                        {moodDefinition ? (
                          <MoodGlyph glyph={moodDefinition.glyph} />
                        ) : day.hasEntry ? (
                          <i className="tide-day__entry-dot" />
                        ) : null}
                      </span>
                      <time className="tide-day__date" dateTime={day.key}>
                        {day.dateLabel}
                      </time>
                      <span className="sr-only">
                        {day.dateLabel}，{day.weekday}
                        {moodDefinition ? `，心情：${moodDefinition.id}` : '，没有心情记录'}
                        {day.hasEntry ? '，有一篇手记' : '，没有手记'}
                        {day.isToday ? '，今天' : ''}
                      </span>
                    </li>
                  )
                })}
              </ol>

              <p className="growth-week__legend">
                圆点颜色是当天的心情；中间的小点代表手记。空心，是还没有潮汐的日子。
              </p>
            </div>

            <div className="growth__formula">
              <span className="growth__formula-label">成长值怎么来</span>
              <p>
                一篇手记 <strong>+{XP_PER_ENTRY}</strong> · 一个心情日{' '}
                <strong>+{XP_PER_MOOD_DAY}</strong> · 每 <strong>{XP_PER_LEVEL}</strong>{' '}
                点升一级
              </p>
            </div>

            {growth.entriesCount === 0 ? (
              <p className="growth__empty">
                现在还没有手记。写下第一篇，棉花糖的灯会从这一刻亮起。
              </p>
            ) : null}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
