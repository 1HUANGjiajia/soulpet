import { Waves } from 'lucide-react'
import { TideButton } from '@/components/tide/TideButton'
import { DisplayText } from '@/components/ui/display-text'

interface TideCoverProps {
  onEnter: () => void
  onOpenArchive: () => void
  onOpenDashboard: () => void
  onOpenGrowth: () => void
  onOpenQuote: () => void
}

/**
 * 封面页：保留原有浮岛、月亮、鲸鱼、标题与蓝调夜色。
 * 海面与鲸鱼完全静止（不使用英雄图的呼吸动画，也不渲染会动的云鲸肖像），
 * 整页只留下「进入潮汐」一个主按钮，旁边是「往日来信」「数据看板」「成长足迹」与「每日一句」四枚安静的入口。
 */
export function TideCover({
  onEnter,
  onOpenArchive,
  onOpenDashboard,
  onOpenGrowth,
  onOpenQuote,
}: TideCoverProps) {
  return (
    <section className='home-hero tide-cover' aria-labelledby='home-title'>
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
            <TideButton className='btn btn--moon btn--lg tide-cover__cta' onClick={onEnter}>
              <Waves aria-hidden='true' />
              进入潮汐
            </TideButton>
            <TideButton
              className='btn btn--ghost-light tide-cover__archive'
              aria-haspopup='dialog'
              onClick={onOpenArchive}
            >
              往日来信
            </TideButton>
            <TideButton
              className='btn btn--ghost-light tide-cover__dashboard'
              aria-haspopup='dialog'
              onClick={onOpenDashboard}
            >
              数据看板
            </TideButton>
            <TideButton
              className='btn btn--ghost-light tide-cover__growth'
              aria-haspopup='dialog'
              onClick={onOpenGrowth}
            >
              成长足迹
            </TideButton>
            <TideButton
              className='btn btn--ghost-light tide-cover__quote'
              aria-haspopup='dialog'
              onClick={onOpenQuote}
            >
              每日一句
            </TideButton>
          </div>
        </div>

        <div className='home-hero__scene-mobile' aria-hidden='true'>
          <img src='/art/island-hero.webp' alt='' decoding='async' />
        </div>

        <p className='home-hero__vertical' aria-hidden='true'>
          月潮浮岛 · 潮汐邮局
        </p>
      </div>
    </section>
  )
}
