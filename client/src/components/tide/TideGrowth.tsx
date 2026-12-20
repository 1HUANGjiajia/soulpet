import { useEffect, useRef } from 'react'
import type { Variants } from 'motion/react'
import { motion } from 'motion/react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSoulpet } from '@/app/useSoulpet'
import { TideWeek } from '@/components/growth/TideWeek'
import { TideButton } from '@/components/tide/TideButton'
import { DisplayText } from '@/components/ui/display-text'

const GROWTH_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

const growthVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.42, ease: GROWTH_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: 'easeIn' },
  },
}

/**
 * 成长：覆盖在封面之上的独立全屏页面，不改动四步流程。
 * 板框沿用原首页的成长区（等级与进度、三个真实数字、七日潮汐），
 * 数据直接来自 useSoulpet 的 growth，不新增任何存储或请求。
 */
export function TideGrowth({ onClose }: { onClose: () => void }) {
  const { growth } = useSoulpet()
  const rootRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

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
      className='tide-archive tide-dashboard tide-growth'
      role='dialog'
      aria-modal='true'
      aria-labelledby='tide-growth-title'
      variants={growthVariants}
      initial='initial'
      animate='animate'
      exit='exit'
    >
      <div className='tide-archive__inner'>
        <header className='tide-archive__head'>
          <h1
            ref={titleRef}
            className='tide-archive__title'
            id='tide-growth-title'
            tabIndex={-1}
          >
            <DisplayText text='成长足迹' />
          </h1>

          <TideButton
            className='btn btn--glass btn--sm tide-archive__back'
            onClick={onClose}
          >
            <ArrowLeft aria-hidden='true' />
            返回封面
          </TideButton>
        </header>

        <p className='tide-growth__lead'>
          <span className='tide-growth__lead-tag'>一起游过的海域</span>
          <span className='tide-growth__lead-text'>
            成长不是一条必须向上的曲线。它更像潮水，有时涨起，有时只是安静地退在远处。
          </span>
        </p>

        {/* 原首页的成长板框：等级、进度、三个真实数字与七日潮汐。 */}
        <section className='home-growth tide-growth__board' aria-label='棉花糖的成长'>
          <div className='home-level'>
            <p className='home-level__chapter'>
              此刻的海域 <em>current tide</em>
            </p>
            <p className='home-level__number' aria-label={`等级 ${growth.level}`}>
              <span>Lv.</span>
              <strong>{String(growth.level).padStart(2, '0')}</strong>
            </p>
            <h2 className='home-level__name'>{growth.stageName}</h2>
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
        </section>
      </div>
    </motion.div>
  )
}
