import { useEffect, useRef } from 'react'
import type { Variants } from 'motion/react'
import { motion } from 'motion/react'
import { ArrowLeft, Bookmark, BookmarkX } from 'lucide-react'
import { TideButton } from '@/components/tide/TideButton'
import { DisplayText } from '@/components/ui/display-text'
import { formatQuoteSavedDate } from '@/lib/dailyQuotes'
import type { QuoteFavorite } from '@/types'

const COLLECTION_EASE: [number, number, number, number] = [0.22, 0.8, 0.26, 1]

const collectionVariants: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.42, ease: COLLECTION_EASE },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.28, ease: 'easeIn' },
  },
}

interface TideQuoteCollectionProps {
  favorites: readonly QuoteFavorite[]
  storageError: string | null
  onRemove: (quoteId: string) => boolean
  onClose: () => void
}

/**
 * 收藏夹：沿用往日来信 / 成长足迹的全屏叠层与焦点规则，不改动四步流程的 step。
 * 列表直接来自 useDailyQuote 的同一份收藏状态，所以在卡片或这里取消收藏都会立即同步。
 */
export function TideQuoteCollection({
  favorites,
  storageError,
  onRemove,
  onClose,
}: TideQuoteCollectionProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLOListElement>(null)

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

  const handleRemove = (quoteId: string, index: number) => {
    if (!onRemove(quoteId)) return
    // 被点的「取消收藏」会随条目一起卸载，把焦点交给下一条；清空后回到标题。
    window.requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-remove-quote]')
      if (buttons && buttons.length > 0) {
        buttons[Math.min(index, buttons.length - 1)]?.focus({ preventScroll: true })
        return
      }
      titleRef.current?.focus({ preventScroll: true })
    })
  }

  return (
    <motion.div
      ref={rootRef}
      className='tide-archive tide-quotes'
      role='dialog'
      aria-modal='true'
      aria-labelledby='tide-quotes-title'
      variants={collectionVariants}
      initial='initial'
      animate='animate'
      exit='exit'
    >
      <div className='tide-quotes__sky' aria-hidden='true' />

      <div className='tide-archive__inner tide-quotes__inner'>
        <header className='tide-archive__head tide-quotes__head'>
          <div>
            <p className='kicker tide-quotes__kicker'>
              每日一句 <em>kept lines</em>
            </p>
            <h1
              ref={titleRef}
              className='tide-archive__title tide-quotes__title'
              id='tide-quotes-title'
              tabIndex={-1}
            >
              <DisplayText text='收藏的句子' />
            </h1>
          </div>

          <TideButton
            className='btn btn--glass btn--sm tide-archive__back'
            onClick={onClose}
          >
            <ArrowLeft aria-hidden='true' />
            返回封面
          </TideButton>
        </header>

        <p className='tide-quotes__lead'>
          有些句子不必马上用上。把喜欢的留在岛上，等某天想再读一遍的时候，就回来看看。
        </p>

        {favorites.length > 0 ? (
          <>
            <p className='tide-quotes__count' role='status'>
              共收好 {favorites.length} 句
            </p>
            <ol className='tide-quotes__list' aria-label='收藏的句子列表' ref={listRef}>
              {favorites.map((item, index) => {
                const savedLabel = formatQuoteSavedDate(item.savedDate)
                return (
                  <li key={item.id}>
                    <article className='tide-quotes__card'>
                      <header className='tide-quotes__card-head'>
                        <span className='quote-type' data-type={item.type}>
                          {item.type}
                        </span>
                        {savedLabel ? (
                          <span className='tide-quotes__saved'>收于 {savedLabel}</span>
                        ) : null}
                      </header>

                      <blockquote className='tide-quotes__text'>
                        <p>{item.text}</p>
                      </blockquote>

                      <footer className='tide-quotes__card-foot'>
                        <p className='tide-quotes__byline'>
                          <span className='tide-quotes__author'>{item.author}</span>
                          <cite className='tide-quotes__source'>{item.source}</cite>
                        </p>

                        <button
                          type='button'
                          className='tide-quotes__remove'
                          data-remove-quote
                          aria-label={`取消收藏：${item.author}${item.source}，${item.text}`}
                          onClick={() => handleRemove(item.id, index)}
                        >
                          <BookmarkX aria-hidden='true' />
                          取消收藏
                        </button>
                      </footer>
                    </article>
                  </li>
                )
              })}
            </ol>
          </>
        ) : (
          <div className='tide-quotes__empty' role='status'>
            <span className='tide-quotes__empty-icon' aria-hidden='true'>
              <Bookmark />
            </span>
            <p className='tide-quotes__empty-title'>还没有收下的句子。</p>
            <p className='tide-quotes__empty-text'>
              回到封面，遇到喜欢的那一句，点一下「收藏」，它就会留在这里。
            </p>
            <button
              type='button'
              className='btn btn--glass tide-quotes__empty-back'
              onClick={onClose}
            >
              回到封面
            </button>
          </div>
        )}

        {storageError ? (
          <p className='tide-quotes__error' role='alert'>
            {storageError}
          </p>
        ) : null}
      </div>
    </motion.div>
  )
}
