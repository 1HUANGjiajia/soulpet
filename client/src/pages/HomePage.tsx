import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Lock,
  MoonStar,
  PenLine,
} from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { CompanionPortrait } from '@/components/art/CompanionPortrait'
import { CompanionReply } from '@/components/companion/CompanionReply'
import { TideWeek } from '@/components/growth/TideWeek'
import { DiaryComposer } from '@/components/journal/DiaryComposer'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { MoodPicker } from '@/components/mood/MoodPicker'
import { PageTransition } from '@/components/layout/PageTransition'
import { DisplayText } from '@/components/ui/display-text'
import { usePageTitle } from '@/hooks/usePageTitle'
import { formatTodayLabel } from '@/lib/date'
import {
  MOOD_BY_ID,
  PET_DEFAULT_MOOD,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
  moodCssVars,
} from '@/lib/moods'

export function HomePage() {
  usePageTitle()
  const { todayMood, growth, entries, pet, unlockedActions, freshUnlocks } = useSoulpet()
  const moodDefinition = getMoodDefinition(todayMood)
  // 棉花糖的行为与情绪光由最近一次 AI 情绪解读驱动；没有解读时回到手动心情的默认状态。
  const petMood = pet?.mood ?? todayMood ?? PET_DEFAULT_MOOD
  const petTone = MOOD_BY_ID[petMood]
  const caption = pet?.message ?? moodDefinition?.caption ?? PET_NO_MOOD_CAPTION
  const latestEntry = entries[0] ?? null
  const tideTone = moodDefinition ?? MOOD_BY_ID[PET_DEFAULT_MOOD]

  return (
    <PageTransition className='home-page'>
      {/* 01 · 蓝调时刻的浮岛与云鲸信使 */}
      <section className='home-hero' aria-labelledby='home-title'>
        <div className='home-hero__art' aria-hidden='true'>
          <img src='/art/island-hero.webp' alt='' fetchPriority='high' decoding='async' />
        </div>
        <div className='home-hero__veil' aria-hidden='true' />

        <div className='home-hero__inner shell-container'>
          <div className='home-hero__copy'>
            <p className='kicker home-hero__kicker'>
              SoulPet 心屿 <em>an island that writes back</em>
            </p>

            <h1 className='home-hero__title' id='home-title'>
              <DisplayText text='把今天的心事，' />
              <br />
              <span>
                <DisplayText text='轻轻放进潮汐。' />
              </span>
            </h1>

            <p className='home-hero__lead'>
              蓝调时刻，浮岛亮起第一盏灯。云鲸信使棉花糖在月潮上空等你——把今天的心情写下来，潮水会带回一封只给你的回信。
            </p>

            <div className='home-hero__actions'>
              <a className='btn btn--moon btn--lg' href='#write'>
                <PenLine aria-hidden='true' />
                写下今天
              </a>
              <a className='btn btn--glass btn--lg' href='#echo'>
                <AudioLines aria-hidden='true' />
                听棉花糖回信
              </a>
            </div>

            <div className='home-hero__meta'>
              <span className='home-hero__live'>
                <i aria-hidden='true' />
                蓝调时刻 · 岛灯已亮
              </span>
              <span className='home-hero__date'>{formatTodayLabel()}</span>
              <Link to='/history' className='home-hero__archive'>
                翻开来信
                <ArrowUpRight aria-hidden='true' />
              </Link>
            </div>
          </div>

          <div className='home-hero__scene-mobile' aria-hidden='true'>
            <img src='/art/island-hero.webp' alt='' decoding='async' />
          </div>

          <p className='home-hero__vertical' aria-hidden='true'>
            月潮浮岛 · 潮汐邮局
          </p>

          <div
            className='hero-pet'
            style={moodCssVars(petTone)}
            data-action={pet?.action ?? undefined}
          >
            <CompanionPortrait
              className='hero-pet__portrait'
              mood={petMood}
              level={growth.level}
              action={pet?.action ?? null}
              unlocked={unlockedActions}
              fresh={freshUnlocks}
            />
            <div className='hero-pet__copy'>
              <p className='hero-pet__name'>
                <strong>棉花糖</strong>
                <span>云鲸信使</span>
                {pet ? (
                  <i className='hero-pet__doing'>{pet.action}</i>
                ) : (
                  <i className='hero-pet__live'>
                    <b aria-hidden='true' />
                    在月潮上空
                  </i>
                )}
              </p>
              <p className='hero-pet__whisper' aria-live='polite'>
                “{caption}”
              </p>
            </div>
            <Link
              to='/growth'
              className='hero-pet__growth'
              aria-label={`棉花糖的成长值 Lv.${growth.level} ${growth.stageName}，${growth.xpInLevel}/${growth.xpPerLevel}，查看成长记录`}
            >
              <span className='hero-pet__growth-top'>
                <span>
                  Lv.{growth.level} · {growth.stageName}
                </span>
                <strong>
                  {growth.xpInLevel}
                  <small> / {growth.xpPerLevel}</small>
                </strong>
              </span>
              <span
                className='hero-pet__meter'
                role='progressbar'
                aria-label='棉花糖的成长值'
                aria-valuemin={0}
                aria-valuemax={growth.xpPerLevel}
                aria-valuenow={growth.xpInLevel}
              >
                <i style={{ width: `${growth.progress * 100}%` }} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 02 · 今日潮汐 */}
      <section
        className='home-tide'
        aria-labelledby='home-tide-title'
        style={moodCssVars(tideTone)}
      >
        <div className='home-tide__beam' aria-hidden='true' />
        <div className='shell-container'>
          <div className='section-head section-head--split'>
            <div>
              <p className='kicker'>
                今日潮汐 <em>how is your inner weather?</em>
              </p>
              <h2 className='section-heading section-heading--on-dark' id='home-tide-title'>
                <DisplayText text='此刻的心，是哪一种潮色？' />
              </h2>
            </div>
            <p className='section-lead section-lead--on-dark'>
              选一种最接近的。它会留在岛上，也会悄悄改变棉花糖今天的光。
            </p>
          </div>

          <div className='tide-stage'>
            <div
              className={`tide-readout${todayMood ? '' : ' is-empty'}`}
              aria-live='polite'
            >
              <div className='tide-readout__now'>
                <span className='tide-readout__en'>
                  {moodDefinition ? moodDefinition.en : 'Unwritten'}
                </span>
                <span className='tide-readout__glyph' aria-hidden='true'>
                  {moodDefinition ? (
                    <MoodGlyph glyph={moodDefinition.glyph} />
                  ) : (
                    <MoonStar />
                  )}
                </span>
                <strong className='tide-readout__name'>{todayMood ?? '未落笔'}</strong>
              </div>
              <p className='tide-readout__caption'>
                “{moodDefinition ? moodDefinition.caption : PET_NO_MOOD_CAPTION}”
              </p>
            </div>

            <MoodPicker variant='tide' />
          </div>
        </div>
      </section>

      {/* 03 · 信纸与回信：首页直接可写、可保存、可请棉花糖回信 */}
      <section
        className='home-write paper-surface'
        aria-labelledby='home-write-title'
      >
        <div className='shell-container'>
          <div className='section-head section-head--split'>
            <div>
              <p className='kicker kicker--ink'>
                今天的信 <em>write it down, let it go</em>
              </p>
              <h2 className='section-heading section-heading--on-light' id='home-write-title'>
                <DisplayText text='把心事写下来，' />
                <br className='home-write__br' />
                <DisplayText text='潮水会替你回信。' />
              </h2>
            </div>
            <p className='section-lead section-lead--on-light'>
              不用写得很好，也不用马上想通。先选好今天的潮色，再把此刻放在信纸上——剩下的，交给潮水和棉花糖。
            </p>
          </div>

          <div className='exchange' id='write'>
            <DiaryComposer showMoodPicker={false} />
            <CompanionReply key={latestEntry?.id ?? 'empty'} />
          </div>

          <p className='exchange-footnote'>
            <Lock aria-hidden='true' />
            手记只保存在这台设备的浏览器里。只有你亲手点下「请棉花糖回信」，最新的一篇才会交给
            DeepSeek 生成回信。
          </p>
        </div>
      </section>

      {/* 04 · 成长值：等级、进度、三个真实数字与七日潮汐 */}
      <section className='home-tides' aria-labelledby='home-tides-title'>
        <div className='home-tides__stars' aria-hidden='true' />
        <div className='shell-container'>
          <div className='section-head section-head--split'>
            <div>
              <p className='kicker'>
                一起游过的海域 <em>the tides we keep</em>
              </p>
              <h2 className='section-heading section-heading--on-dark' id='home-tides-title'>
                <DisplayText text='每写下一封信，' />
                <br className='home-tides__br' />
                <DisplayText text='岛就往月光靠近一点。' />
              </h2>
            </div>
            <p className='section-lead section-lead--on-dark'>
              成长不是一条必须向上的曲线。它更像潮水，有时涨起，有时只是安静地退在远处。
            </p>
          </div>

          <div className='home-growth'>
            <div className='home-level'>
              <p className='home-level__chapter'>
                此刻的海域 <em>current tide</em>
              </p>
              <p className='home-level__number' aria-label={`等级 ${growth.level}`}>
                <span>Lv.</span>
                <strong>{String(growth.level).padStart(2, '0')}</strong>
              </p>
              <h3 className='home-level__name'>{growth.stageName}</h3>
              <p className='home-level__note'>{growth.stageNote}</p>

              <div className='home-level__progress'>
                <div className='home-level__progress-top'>
                  <span>这一程的成长值</span>
                  <strong>
                    {growth.xpInLevel}
                    <small> / {growth.xpPerLevel}</small>
                  </strong>
                </div>
                <div
                  className='meter meter--dark meter--glow'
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

              <Link to='/growth' className='btn btn--glass home-level__cta'>
                走进成长海域
                <ArrowRight aria-hidden='true' />
              </Link>
            </div>

            <div className='home-growth__data'>
              <dl className='home-stats'>
                <div>
                  <dt>收好的信</dt>
                  <dd>
                    {growth.entriesCount}
                    <small>封</small>
                  </dd>
                </div>
                <div>
                  <dt>有心情的日子</dt>
                  <dd>
                    {growth.moodDays}
                    <small>天</small>
                  </dd>
                </div>
                <div>
                  <dt>连续记录</dt>
                  <dd>
                    {growth.streak}
                    <small>天</small>
                  </dd>
                </div>
              </dl>

              <div className='home-week'>
                <div className='home-week__head'>
                  <p>
                    最近七天的潮汐 <em>seven tides</em>
                  </p>
                  <Link to='/growth' className='tide-link'>
                    看全部成长
                    <ArrowUpRight aria-hidden='true' />
                  </Link>
                </div>
                <TideWeek days={growth.week} />
                <p className='home-week__legend'>
                  每一枚光点都是一次诚实的记录；空心潮位，是还没有落笔的日子。
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 · 收束 */}
      <section className='home-closing' aria-labelledby='home-closing-title'>
        <div className='home-closing__glow' aria-hidden='true' />
        <div className='shell-container home-closing__inner'>
          <p className='script home-closing__script'>stay a little longer</p>
          <h2 className='home-closing__title' id='home-closing-title'>
            <DisplayText text='岛不催你靠岸。' />
          </h2>
          <p className='home-closing__lead'>
            想写的时候写，想停的时候停。灯会一直亮着，棉花糖也一直在。
          </p>
          <div className='home-closing__actions'>
            <Link className='btn btn--moon btn--lg' to='/journal'>
              <PenLine aria-hidden='true' />
              写今天的信
            </Link>
            <Link className='btn btn--glass btn--lg' to='/history'>
              翻阅来信
              <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  )
}
