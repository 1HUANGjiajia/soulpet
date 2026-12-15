import { motion, useReducedMotion } from 'motion/react'
import type { GrowthSummary, MoodId } from '../../types'
import { formatTodayLabel } from '../../lib/date'
import {
  ArrowDownIcon,
  LockIcon,
  PenIcon,
} from '../ui/Icons'
import { IslandScene } from './IslandScene'
import './hero.css'

interface HeroProps {
  mood: MoodId | null
  growth: GrowthSummary
}

const HERO_STARS = [
  { top: '12%', left: '7%', size: 2, opacity: 0.5, delay: '0.2s' },
  { top: '22%', left: '31%', size: 1.5, opacity: 0.35, delay: '1.4s' },
  { top: '9%', left: '46%', size: 2.4, opacity: 0.45, delay: '2.6s' },
  { top: '34%', left: '4%', size: 1.5, opacity: 0.3, delay: '0.9s' },
  { top: '40%', left: '22%', size: 2, opacity: 0.35, delay: '3.1s' },
  { top: '8%', left: '60%', size: 1.6, opacity: 0.3, delay: '1.8s' },
  { top: '26%', left: '56%', size: 2.2, opacity: 0.35, delay: '0.5s' },
  { top: '48%', left: '37%', size: 1.4, opacity: 0.25, delay: '2.2s' },
  { top: '15%', left: '86%', size: 2, opacity: 0.35, delay: '3.6s' },
  { top: '44%', left: '92%', size: 1.4, opacity: 0.25, delay: '1.1s' },
]

const EASE = [0.22, 0.8, 0.26, 1] as const

export function Hero({ mood, growth }: HeroProps) {
  const reduceMotion = useReducedMotion()

  const fadeUp = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: EASE },
  })

  return (
    <section className="hero" id="island" aria-labelledby="hero-title">
      <div className="hero__sky" aria-hidden="true">
        {HERO_STARS.map((star, index) => (
          <span
            key={index}
            className="hero__star"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      <div className="container hero__inner">
        <div className="hero__copy">
          <motion.p className="hero__kicker" {...fadeUp(0.05)}>
            <span className="hero__kicker-line" aria-hidden="true" />
            SOULPET · 心屿
          </motion.p>

          <h1 className="hero__title" id="hero-title">
            <span className="hero__line">
              <motion.span
                className="hero__line-inner"
                initial={reduceMotion ? false : { y: '112%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.95, delay: 0.12, ease: EASE }}
              >
                今天也辛苦啦，
              </motion.span>
            </span>
            <span className="hero__line">
              <motion.span
                className="hero__line-inner"
                initial={reduceMotion ? false : { y: '112%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.95, delay: 0.24, ease: EASE }}
              >
                欢迎回到
                <span className="hero__accent">心屿</span>。
              </motion.span>
            </span>
          </h1>

          <motion.p className="hero__script" {...fadeUp(0.42)}>
            a softer place to land
          </motion.p>

          <motion.p className="hero__lead" {...fadeUp(0.5)}>
            把今天的心事写成一封信，交给小信使棉花糖。不必急着好起来，在这里，每种情绪都会被轻轻接住。
          </motion.p>

          <motion.div className="hero__actions" {...fadeUp(0.6)}>
            <a className="btn btn--sun" href="#journal">
              <PenIcon />
              写下此刻
            </a>
            <a className="btn btn--ghost-light" href="#mood">
              先选一枚心情
              <ArrowDownIcon />
            </a>
          </motion.div>

          <motion.div className="hero__meta" {...fadeUp(0.7)}>
            <span>
              <LockIcon />
              心事只留在这台设备
            </span>
            <i className="hero__meta-dot" aria-hidden="true" />
            <span>{formatTodayLabel()}</span>
          </motion.div>
        </div>

        <div className="hero__visual">
          <motion.div
            className="hero__scene-wrap"
            initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.2, ease: EASE }}
          >
            <IslandScene mood={mood} level={growth.level} />
          </motion.div>

          <motion.div className="pet-passport" {...fadeUp(0.72)}>
            <div className="pet-passport__identity">
              <span className="pet-passport__name">棉花糖</span>
              <span className="pet-passport__role">岛屿信使</span>
              <span className="pet-passport__status">
                <i aria-hidden="true" />
                在岸边陪你
              </span>
            </div>

            <div className="pet-passport__growth">
              <div className="pet-passport__growth-head">
                <span>成长值</span>
                <strong>
                  {growth.xpInLevel}
                  <small> / {growth.xpPerLevel}</small>
                </strong>
              </div>
              <div
                className="pet-meter"
                role="progressbar"
                aria-label="棉花糖的成长值"
                aria-valuemin={0}
                aria-valuemax={growth.xpPerLevel}
                aria-valuenow={growth.xpInLevel}
              >
                <span style={{ width: `${growth.progress * 100}%` }} />
              </div>
              <p className="pet-passport__level">
                Lv.{growth.level} · {growth.stageName}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <a className="hero__scroll" href="#mood" aria-label="沿着潮声向下，前往今日潮汐">
        <span>沿着潮声往下</span>
        <i aria-hidden="true" />
      </a>

      <svg
        className="hero__tide"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 64 C 210 24 390 108 650 72 C 900 38 1130 30 1440 68 L1440 120 L0 120Z"
          fill="rgba(232,223,207,.28)"
        />
        <path
          d="M0 86 C 250 48 480 128 760 90 C 1000 58 1230 66 1440 92 L1440 120 L0 120Z"
          fill="#f4efe4"
        />
      </svg>
    </section>
  )
}
