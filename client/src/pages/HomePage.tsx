import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Variants } from 'motion/react'
import { DailyQuoteDialog } from '@/components/tide/DailyQuoteDialog'
import { TideArchive } from '@/components/tide/TideArchive'
import { TideCover } from '@/components/tide/TideCover'
import { TideDashboard } from '@/components/tide/TideDashboard'
import { TideGrowth } from '@/components/tide/TideGrowth'
import { TideMoodStep } from '@/components/tide/TideMoodStep'
import { TideQuoteCollection } from '@/components/tide/TideQuoteCollection'
import { TideReplyStep } from '@/components/tide/TideReplyStep'
import { TideSky } from '@/components/tide/TideSky'
import { TideWriteStep } from '@/components/tide/TideWriteStep'
import { useDailyQuote } from '@/hooks/useDailyQuote'
import { usePageTitle } from '@/hooks/usePageTitle'
import { createTideReply } from '@/lib/tideReply'
import type { TideReply } from '@/lib/tideReply'
import { saveTideLetter } from '@/lib/tideArchive'
import {
  TIDE_STEP_ANNOUNCEMENTS,
  TIDE_STEP_TITLES,
} from '@/lib/tideFlow'
import type { TideStep } from '@/lib/tideFlow'
import type { MoodId } from '@/types'

const PAGE_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

/**
 * 页面只做「淡入 / 淡出」，不做位移或缩放。
 * 这样封面鲸鱼在任何时刻都待在原地；内页的上浮感交给各页内容的 CSS 入场。
 */
const pageVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.55, ease: PAGE_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.32, ease: 'easeIn' },
  },
}

/**
 * 封面 → 情绪 → 写信 → 回信。
 * 四步共用一份本地状态，用状态切换而不是新增路由；不触发任何 API / AI 请求。
 */
export function HomePage() {
  const [step, setStep] = useState<TideStep>('cover')
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [dashboardOpen, setDashboardOpen] = useState(false)
  const [growthOpen, setGrowthOpen] = useState(false)
  const [quoteOpen, setQuoteOpen] = useState(false)
  const [quotesOpen, setQuotesOpen] = useState(false)
  const [quoteNotice, setQuoteNotice] = useState<{ dateKey: string; text: string } | null>(null)
  const [mood, setMood] = useState<MoodId | null>(null)
  const dailyQuote = useDailyQuote()
  const [letter, setLetter] = useState('')
  const [reply, setReply] = useState<TideReply | null>(null)
  const [letterFocused, setLetterFocused] = useState(false)
  const flowRef = useRef<HTMLDivElement>(null)
  const sealingRef = useRef(false)

  usePageTitle(TIDE_STEP_TITLES[step])

  // 鼠标移动：只把指针位置写成 CSS 变量，让背景星光微微聚光，不在 React 里逐帧重渲染。
  useEffect(() => {
    const node = flowRef.current
    if (!node) return

    let frame = 0
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      if (frame) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const x = Math.min(Math.max(event.clientX / window.innerWidth, 0), 1)
        const y = Math.min(Math.max(event.clientY / window.innerHeight, 0), 1)
        node.style.setProperty('--tide-px', (x * 2 - 1).toFixed(3))
        node.style.setProperty('--tide-py', (y * 2 - 1).toFixed(3))
        node.style.setProperty('--tide-pointer-x', `${(x * 100).toFixed(1)}%`)
        node.style.setProperty('--tide-pointer-y', `${(y * 100).toFixed(1)}%`)
        node.style.setProperty('--tide-pointer-opacity', '1')
      })
    }

    const handleLeave = () => {
      node.style.setProperty('--tide-pointer-opacity', '0')
    }

    window.addEventListener('pointermove', handleMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handleLeave)
    window.addEventListener('blur', handleLeave)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('blur', handleLeave)
    }
  }, [])

  const goTo = useCallback((next: TideStep) => {
    setLetterFocused(false)
    setStep(next)
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])

  const openArchive = useCallback(() => setArchiveOpen(true), [])
  const closeArchive = useCallback(() => setArchiveOpen(false), [])
  const openDashboard = useCallback(() => setDashboardOpen(true), [])
  const closeDashboard = useCallback(() => setDashboardOpen(false), [])
  const openGrowth = useCallback(() => setGrowthOpen(true), [])
  const closeGrowth = useCallback(() => setGrowthOpen(false), [])
  const openQuote = useCallback(() => setQuoteOpen(true), [])
  const closeQuote = useCallback(() => {
    setQuoteOpen(false)
    setQuoteNotice(null)
  }, [])
  const openQuotes = useCallback(() => setQuotesOpen(true), [])
  const closeQuotes = useCallback(() => setQuotesOpen(false), [])

  const handleToggleQuoteFavorite = () => {
    const result = dailyQuote.toggleFavorite()
    if (!result.ok) {
      setQuoteNotice(null)
      return
    }
    setQuoteNotice({
      dateKey: dailyQuote.dateKey,
      text: result.favorited
        ? '今天这一句，已经收进收藏夹了。'
        : '已经把今天这一句从收藏夹里取出来了。',
    })
  }

  const enterTide = () => {
    sealingRef.current = false
    goTo('mood')
  }

  const handleMoodNext = () => {
    if (!mood) return
    sealingRef.current = false
    goTo('write')
  }

  const handleBackToCover = () => {
    setMood(null)
    setLetter('')
    setReply(null)
    goTo('cover')
  }

  const handleSealLetter = () => {
    const content = letter.trim()
    if (!content || sealingRef.current) return
    sealingRef.current = true
    const activeMood = mood ?? '平静'
    const now = new Date()
    const nextReply = createTideReply({ content, mood: activeMood, now })
    saveTideLetter({ content, mood: activeMood, now, reply: nextReply })
    setLetter(content)
    setReply(nextReply)
    goTo('reply')
  }

  const handleWriteAnother = () => {
    sealingRef.current = false
    setLetter('')
    setReply(null)
    goTo('write')
  }

  return (
    <div className='tide-flow' ref={flowRef}>
      <TideSky
        visible={step !== 'cover'}
        step={step}
        mood={mood}
        softened={step === 'write' && letterFocused}
      />

      <p className='sr-only' role='status' aria-live='polite'>
        {TIDE_STEP_ANNOUNCEMENTS[step]}
      </p>

      <AnimatePresence mode='wait' initial={false}>
        {step === 'cover' ? (
          <motion.div
            key='cover'
            className='tide-flow__view'
            variants={pageVariants}
            initial='initial'
            animate='animate'
            exit='exit'
          >
            <TideCover
              onEnter={enterTide}
              onOpenArchive={openArchive}
              onOpenDashboard={openDashboard}
              onOpenGrowth={openGrowth}
              onOpenQuote={openQuote}
            />
          </motion.div>
        ) : null}

        {step === 'mood' ? (
          <motion.div
            key='mood'
            className='tide-flow__view'
            variants={pageVariants}
            initial='initial'
            animate='animate'
            exit='exit'
          >
            <TideMoodStep
              mood={mood}
              onSelect={setMood}
              onNext={handleMoodNext}
              onBack={handleBackToCover}
            />
          </motion.div>
        ) : null}

        {step === 'write' ? (
          <motion.div
            key='write'
            className='tide-flow__view'
            variants={pageVariants}
            initial='initial'
            animate='animate'
            exit='exit'
          >
            <TideWriteStep
              mood={mood}
              content={letter}
              onChange={setLetter}
              onSubmit={handleSealLetter}
              onBack={() => goTo('mood')}
              onFocusChange={setLetterFocused}
            />
          </motion.div>
        ) : null}

        {step === 'reply' && reply ? (
          <motion.div
            key='reply'
            className='tide-flow__view'
            variants={pageVariants}
            initial='initial'
            animate='animate'
            exit='exit'
          >
            <TideReplyStep
              reply={reply}
              mood={mood ?? '平静'}
              onWriteAnother={handleWriteAnother}
              onReturnHome={handleBackToCover}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {archiveOpen ? (
          <TideArchive key='tide-archive' onClose={closeArchive} />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {dashboardOpen ? (
          <TideDashboard key='tide-dashboard' onClose={closeDashboard} />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {growthOpen ? <TideGrowth key='tide-growth' onClose={closeGrowth} /> : null}
      </AnimatePresence>

      <AnimatePresence>
        {quoteOpen ? (
          <DailyQuoteDialog
            key='daily-quote-dialog'
            quote={dailyQuote.quote}
            isFavorite={dailyQuote.isFavorite}
            favoriteCount={dailyQuote.favorites.length}
            notice={
              quoteNotice && quoteNotice.dateKey === dailyQuote.dateKey
                ? quoteNotice.text
                : null
            }
            error={dailyQuote.storageError}
            suspended={quotesOpen}
            onToggleFavorite={handleToggleQuoteFavorite}
            onOpenCollection={openQuotes}
            onClose={closeQuote}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {quotesOpen ? (
          <TideQuoteCollection
            key='tide-quote-collection'
            favorites={dailyQuote.favorites}
            storageError={dailyQuote.storageError}
            onRemove={dailyQuote.removeFavorite}
            onClose={closeQuotes}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}
