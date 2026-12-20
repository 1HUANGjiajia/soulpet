import { Bookmark, ChevronRight } from 'lucide-react'
import type { DailyQuote } from '@/types'
import { cn } from '@/lib/utils'

interface DailyQuoteCardProps {
  quote: DailyQuote
  isFavorite: boolean
  favoriteCount: number
  notice: string | null
  error: string | null
  onToggleFavorite: () => void
  onOpenCollection: () => void
}

/**
 * 首页封面「每日一句」弹出的今日卡片。
 * 一块深色玻璃的安静注脚：句子、作者出处、类型与收藏 / 收藏夹入口都在同一张卡里。
 */
export function DailyQuoteCard({
  quote,
  isFavorite,
  favoriteCount,
  notice,
  error,
  onToggleFavorite,
  onOpenCollection,
}: DailyQuoteCardProps) {
  return (
    <article className='daily-quote' aria-labelledby='daily-quote-heading'>
      <svg
        className='daily-quote__constellation'
        viewBox='0 0 120 76'
        fill='none'
        aria-hidden='true'
      >
        <path
          d='M12 50 L35 31 L57 39 L80 16 L106 26'
          stroke='currentColor'
          strokeWidth='0.7'
          strokeDasharray='2 3'
        />
        <circle cx='12' cy='50' r='1.5' fill='currentColor' />
        <circle cx='35' cy='31' r='1.9' fill='currentColor' />
        <circle cx='57' cy='39' r='1.2' fill='currentColor' />
        <circle cx='80' cy='16' r='2.3' fill='currentColor' />
        <circle cx='106' cy='26' r='1.4' fill='currentColor' />
      </svg>

      <header className='daily-quote__head'>
        <h2 className='kicker daily-quote__kicker' id='daily-quote-heading'>
          每日一句 <em>a line for today</em>
        </h2>
        <span className='quote-type' data-type={quote.type}>
          {quote.type}
        </span>
      </header>

      <blockquote className='daily-quote__quote'>
        <span className='daily-quote__mark' aria-hidden='true'>
          “
        </span>
        <p className='daily-quote__text'>{quote.text}</p>
      </blockquote>

      <footer className='daily-quote__foot'>
        <p className='daily-quote__byline'>
          <span className='daily-quote__author'>{quote.author}</span>
          <cite className='daily-quote__source'>{quote.source}</cite>
        </p>

        <div className='daily-quote__actions'>
          <button
            type='button'
            className={cn('daily-quote__favorite', isFavorite && 'is-favorite')}
            aria-pressed={isFavorite}
            onClick={onToggleFavorite}
          >
            <Bookmark aria-hidden='true' />
            <span>{isFavorite ? '已收藏' : '收藏'}</span>
          </button>

          <button
            type='button'
            className='daily-quote__collection'
            aria-haspopup='dialog'
            onClick={onOpenCollection}
          >
            <span>收藏夹</span>
            <span className='daily-quote__count' aria-label={`已收藏 ${favoriteCount} 句`}>
              {favoriteCount}
            </span>
            <ChevronRight aria-hidden='true' />
          </button>
        </div>
      </footer>

      <p
        className={cn('daily-quote__notice', error && 'is-error')}
        role='status'
        aria-live='polite'
      >
        {error ?? notice ?? ''}
      </p>
    </article>
  )
}
