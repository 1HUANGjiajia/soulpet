import { useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent } from 'react'
import { ChevronLeft, Lock, PenLine } from 'lucide-react'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { TideButton } from '@/components/tide/TideButton'
import { TideRail } from '@/components/tide/TideRail'
import { DisplayText } from '@/components/ui/display-text'
import { formatTodayLabel } from '@/lib/date'
import { MAX_DIARY_CHARS } from '@/lib/storage'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'

interface TideWriteStepProps {
  mood: MoodId | null
  content: string
  onChange: (value: string) => void
  onSubmit: () => void
  onBack: () => void
  onFocusChange: (focused: boolean) => void
}

/**
 * 写信页：沿用首页信纸（.diary-composer）的纸面质感与横线，只保留一个主按钮。
 * 聚焦输入框时，TideSky 的海面与月晕会慢慢变柔；失焦后恢复。
 */
export function TideWriteStep({
  mood,
  content,
  onChange,
  onSubmit,
  onBack,
  onFocusChange,
}: TideWriteStepProps) {
  const [focused, setFocused] = useState(false)
  const moodDefinition = getMoodDefinition(mood)
  const prompt =
    moodDefinition?.selfPrompt ??
    '今天有什么事情让你印象深刻？开心也好，难过也好，都值得被轻轻记下来。'
  const ready = content.trim().length > 0

  const handleFocus = (next: boolean) => {
    setFocused(next)
    onFocusChange(next)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (ready) onSubmit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      if (ready) onSubmit()
    }
  }

  return (
    <section
      className={cn('tide-step tide-write', focused && 'is-focusing')}
      aria-labelledby='tide-write-title'
    >
      <div className='shell-container tide-step__inner'>
        <TideRail current={2} />

        <div className='tide-step__body'>
          <div className='tide-write__body'>
            <div className='tide-write__intro tide-enter'>
              <div>
                <p className='kicker'>
                  今天的信 <em>write it down, let it go</em>
                </p>
                <h1
                  className='section-heading section-heading--on-dark tide-write__title'
                  id='tide-write-title'
                >
                  <DisplayText text='把心事写下来，' />
                  <br />
                  <DisplayText text='潮水会替你回信。' />
                </h1>
              </div>
              <p className='section-lead section-lead--on-dark tide-write__lead'>
                不用写得很好，也不用马上想通。先选好今天的潮色，再把此刻放在信纸上——剩下的，交给潮水。
              </p>
            </div>

            <form
              className='diary-composer tide-letter tide-enter'
              style={{ '--enter-delay': '0.1s' } as CSSProperties}
              aria-labelledby='tide-write-title'
              onSubmit={handleSubmit}
            >
              <div className='diary-composer__head'>
                <div>
                  <p className='kicker kicker--ink'>
                    写给今天 <em>a letter to today</em>
                  </p>
                  <h2 className='diary-composer__title'>给今天的自己，留一封信</h2>
                </div>
                <div className='diary-composer__date'>
                  <span>{formatTodayLabel()}</span>
                  {moodDefinition ? (
                    <span
                      className='diary-stamp'
                      style={moodCssVars(moodDefinition)}
                      title='今天的心情印章'
                    >
                      <MoodGlyph glyph={moodDefinition.glyph} />
                      {moodDefinition.id}
                    </span>
                  ) : (
                    <span className='diary-stamp is-empty'>未选潮色</span>
                  )}
                </div>
              </div>

              <p className='diary-composer__prompt' id='tide-letter-prompt'>
                {prompt}
              </p>

              <div className='diary-composer__sheet'>
                <label className='sr-only' htmlFor='tide-letter-editor'>
                  写下此刻的心事
                </label>
                <textarea
                  id='tide-letter-editor'
                  className='diary-composer__textarea tide-letter__textarea'
                  value={content}
                  onChange={(event) => onChange(event.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => handleFocus(true)}
                  onBlur={() => handleFocus(false)}
                  placeholder='亲爱的自己，今天……'
                  maxLength={MAX_DIARY_CHARS}
                  rows={8}
                  spellCheck={false}
                  aria-describedby='tide-letter-prompt tide-letter-count'
                />
                <div className='diary-composer__meta'>
                  <span className='diary-composer__draft'>
                    {focused ? '海面安静下来了，慢慢写。' : '写下的字只停在这片潮汐里。'}
                  </span>
                  <span id='tide-letter-count'>
                    {content.length} / {MAX_DIARY_CHARS}
                  </span>
                </div>
              </div>

              <div className='diary-composer__footer'>
                <p className='diary-composer__privacy'>
                  <Lock aria-hidden='true' />
                  这封信不会被发送到别处
                </p>
                <div className='diary-composer__actions'>
                  <span className='diary-composer__shortcut'>Ctrl / ⌘ + Enter</span>
                  <TideButton
                    type='submit'
                    className='btn btn--solid btn--lg'
                    disabled={!ready}
                  >
                    <PenLine aria-hidden='true' />
                    收好这封信
                  </TideButton>
                </div>
              </div>
            </form>

            <div
              className='tide-write__back tide-enter'
              style={{ '--enter-delay': '0.2s' } as CSSProperties}
            >
              <button type='button' className='tide-quiet-link' onClick={onBack}>
                <ChevronLeft aria-hidden='true' />
                上一步 · 换一种潮色
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
