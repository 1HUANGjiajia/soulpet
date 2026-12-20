import { useEffect, useRef } from 'react'
import type { Variants } from 'motion/react'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { DailyQuoteCard } from '@/components/tide/DailyQuoteCard'
import { TideButton } from '@/components/tide/TideButton'
import type { DailyQuote } from '@/types'

const DIALOG_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

const backdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.28, ease: DIALOG_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

const panelVariants: Variants = {
  initial: { opacity: 0, y: 14, scale: 0.975 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.38, ease: DIALOG_EASE },
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.985,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
}

interface DailyQuoteDialogProps {
  quote: DailyQuote
  isFavorite: boolean
  favoriteCount: number
  notice: string | null
  error: string | null
  /** 收藏夹叠层盖在上面时，让出 Esc 与 Tab 的接管权，避免两层同时关闭。 */
  suspended: boolean
  onToggleFavorite: () => void
  onOpenCollection: () => void
  onClose: () => void
}

/**
 * 首页封面「每日一句」入口弹出的今日卡片。
 * 卡片沿用写信页时期的一体式玻璃注脚，这里只加一层薄暮遮罩、一枚「合上」与焦点管理；
 * 收藏夹仍走全屏叠层，打开时本层留在下面，关闭后焦点回到这里的「收藏夹」。
 */
export function DailyQuoteDialog({
  quote,
  isFavorite,
  favoriteCount,
  notice,
  error,
  suspended,
  onToggleFavorite,
  onOpenCollection,
  onClose,
}: DailyQuoteDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.focus({ preventScroll: true })

    return () => {
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) {
        previousFocus.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    if (suspended) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const node = panelRef.current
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

      if (active === node || !node.contains(active)) {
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
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose, suspended])

  return (
    <motion.div
      className='tide-quote-dialog'
      variants={backdropVariants}
      initial='initial'
      animate='animate'
      exit='exit'
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={panelRef}
        className='tide-quote-dialog__panel'
        role='dialog'
        aria-modal='true'
        aria-labelledby='daily-quote-heading'
        tabIndex={-1}
        variants={panelVariants}
      >
        <div className='tide-quote-dialog__bar'>
          <TideButton
            className='btn btn--glass btn--sm tide-quote-dialog__close'
            onClick={onClose}
          >
            <X aria-hidden='true' />
            合上
          </TideButton>
        </div>

        <DailyQuoteCard
          quote={quote}
          isFavorite={isFavorite}
          favoriteCount={favoriteCount}
          notice={notice}
          error={error}
          onToggleFavorite={onToggleFavorite}
          onOpenCollection={onOpenCollection}
        />
      </motion.div>
    </motion.div>
  )
}
