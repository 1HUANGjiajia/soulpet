import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { ArrowLeft, PenLine, Sparkles } from 'lucide-react'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { TideButton } from '@/components/tide/TideButton'
import { TideRail } from '@/components/tide/TideRail'
import { DisplayText } from '@/components/ui/display-text'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { formatTime, formatTodayLabel } from '@/lib/date'
import type { TideReply } from '@/lib/tideReply'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'

interface TideReplyStepProps {
  reply: TideReply
  mood: MoodId
  onWriteAnother: () => void
  onReturnHome: () => void
}

/**
 * 回信页：静态的白鲸、深色回信卡片、星光与海面。
 * 先留一小段「潮水正在送信」的等待，再让句子一句一句浮上来；
 * 减少动态效果时跳过等待与上浮动画。
 */
export function TideReplyStep({
  reply,
  mood,
  onWriteAnother,
  onReturnHome,
}: TideReplyStepProps) {
  const reduceMotion = usePrefersReducedMotion()
  const [revealed, setRevealed] = useState(false)
  const moodDefinition = getMoodDefinition(mood)

  useEffect(() => {
    const delay = reduceMotion ? 0 : 1100
    const timer = window.setTimeout(() => setRevealed(true), delay)
    return () => window.clearTimeout(timer)
  }, [reduceMotion, reply.id])

  const sentAt = new Date(reply.createdAt)
  const dateLabel = Number.isNaN(sentAt.getTime())
    ? formatTodayLabel()
    : formatTodayLabel(sentAt)
  const timeLabel = formatTime(reply.createdAt)

  return (
    <section
      className='tide-step tide-reply'
      style={moodDefinition ? moodCssVars(moodDefinition) : undefined}
      aria-labelledby='tide-reply-title'
    >
      <div className='shell-container tide-step__inner'>
        <TideRail current={3} />

        <div className='tide-step__body'>
          <div className='tide-reply__grid'>
            <div className='tide-reply__companion tide-enter-fade'>
              <p className='script tide-reply__script'>from the deep, with the tide</p>
              <div className='tide-reply__whale'>
                <img
                  src='/art/companion-whale.webp'
                  alt='云鲸棉花糖闭着眼，安静地浮在星海与月光之间'
                  decoding='async'
                  draggable={false}
                />
              </div>
              <p className='tide-reply__whisper'>“信收到了。我读了两遍。”</p>
            </div>

            <div className='tide-reply__main'>
              <article
                className='tide-reply-card tide-enter'
                style={{ '--enter-delay': '0.1s' } as CSSProperties}
                aria-labelledby='tide-reply-title'
                aria-busy={!revealed}
              >
                <header className='tide-reply-card__head'>
                  <div className='tide-reply-card__top'>
                    <p className='kicker tide-reply-card__label'>
                      <Sparkles aria-hidden='true' />
                      棉花糖的回信
                      <em>a letter from the deep</em>
                    </p>
                    {moodDefinition ? (
                      <span
                        className='tide-mood-chip'
                        style={moodCssVars(moodDefinition)}
                      >
                        <MoodGlyph glyph={moodDefinition.glyph} />
                        {moodDefinition.id}
                      </span>
                    ) : null}
                  </div>

                  <h1 className='tide-reply__title' id='tide-reply-title'>
                    <DisplayText text='潮水替你回了信。' />
                  </h1>
                  <p className='tide-reply-card__to'>
                    致此刻的你
                    <i aria-hidden='true' />
                    {dateLabel}
                  </p>
                </header>

                <div className='tide-reply-card__rule' aria-hidden='true' />

                <div
                  className={cn('tide-reply-card__body', revealed && 'is-revealed')}
                  aria-live='polite'
                >
                  {revealed ? (
                    <>
                      {reply.paragraphs.map((paragraph, index) => (
                        <p
                          key={index}
                          className={cn(
                            'tide-reply__paragraph',
                            index === 0 && 'is-lead',
                          )}
                          style={{ '--enter-order': index } as CSSProperties}
                        >
                          {paragraph}
                        </p>
                      ))}
                      <p
                        className='tide-reply__closing'
                        style={
                          { '--enter-order': reply.paragraphs.length } as CSSProperties
                        }
                      >
                        {reply.closing}
                      </p>
                    </>
                  ) : (
                    <div className='tide-reply__waiting' role='status'>
                      <span className='tide-reply__waiting-line' aria-hidden='true' />
                      <p>
                        潮水正在把回信送上来
                        <span className='tide-reply__dots' aria-hidden='true'>
                          <i />
                          <i />
                          <i />
                        </span>
                      </p>
                    </div>
                  )}
                </div>

                <footer className='tide-reply-card__sign'>
                  <span className='tide-reply-card__signature'>{reply.signature}</span>
                  <small>
                    {timeLabel ? `${timeLabel} · ` : ''}
                    月潮邮局
                  </small>
                </footer>
              </article>

              {revealed ? (
                <>
                  <div
                    className='tide-reply__actions tide-enter'
                    style={{ '--enter-delay': '0.18s' } as CSSProperties}
                  >
                    <TideButton className='btn btn--moon btn--lg' onClick={onWriteAnother}>
                      <PenLine aria-hidden='true' />
                      再写一封
                    </TideButton>
                    <TideButton
                      className='btn btn--ghost-light btn--lg'
                      onClick={onReturnHome}
                    >
                      <ArrowLeft aria-hidden='true' />
                      返回封面
                    </TideButton>
                  </div>

                  <p
                    className='tide-reply__boundary tide-enter'
                    style={{ '--enter-delay': '0.26s' } as CSSProperties}
                  >
                    月潮来信 · 若你正处在难以承受的时刻，请联系身边可信任的人或当地紧急服务。
                  </p>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
