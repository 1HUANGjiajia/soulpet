import type { CSSProperties } from 'react'
import { ArrowRight, ChevronLeft, MoonStar } from 'lucide-react'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { TideButton } from '@/components/tide/TideButton'
import { TideRail } from '@/components/tide/TideRail'
import { DisplayText } from '@/components/ui/display-text'
import {
  MOODS,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
  moodCssVars,
} from '@/lib/moods'
import type { MoodId } from '@/types'
import { cn } from '@/lib/utils'

interface TideMoodStepProps {
  mood: MoodId | null
  onSelect: (mood: MoodId) => void
  onNext: () => void
  onBack: () => void
}

/**
 * 情绪选择页：直接复用首页「今日潮汐」的潮位管与左侧读字排版。
 * 选中后，潮位上升、读字换成该情绪、页面环境光微亮，下一步按钮同时亮起。
 */
export function TideMoodStep({ mood, onSelect, onNext, onBack }: TideMoodStepProps) {
  const moodDefinition = getMoodDefinition(mood)
  const style = moodDefinition ? moodCssVars(moodDefinition) : undefined

  return (
    <section
      className={cn('tide-step tide-mood', moodDefinition && 'has-mood')}
      style={style}
      aria-labelledby='tide-mood-title'
    >
      <div className='shell-container tide-step__inner'>
        <TideRail current={1} />

        <div className='tide-step__body tide-mood__body'>
          <div className='tide-mood__intro tide-enter'>
            <div>
              <p className='kicker'>
                今日潮汐 <em>how is your inner weather?</em>
              </p>
              <h1
                className='section-heading section-heading--on-dark tide-mood__title'
                id='tide-mood-title'
              >
                <DisplayText text='此刻的心，是哪一种潮色？' />
              </h1>
            </div>
            <p className='section-lead section-lead--on-dark tide-mood__lead'>
              选一种最接近的。它会留在岛上，也会悄悄改变棉花糖今天的光。
            </p>
          </div>

          <div
            className='tide-mood__stage-wrap tide-enter'
            style={{ '--enter-delay': '0.1s' } as CSSProperties}
          >
            <div className='tide-stage tide-mood__stage'>
              <div
                className={cn('tide-readout', !moodDefinition && 'is-empty')}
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
                  <strong className='tide-readout__name'>
                    {moodDefinition ? moodDefinition.id : '未落笔'}
                  </strong>
                </div>
                <p className='tide-readout__caption'>
                  “{moodDefinition ? moodDefinition.caption : PET_NO_MOOD_CAPTION}”
                </p>
              </div>

              <div className='mood-picker mood-picker--tide tide-mood__picker'>
                <div className='mood-picker__list' role='group' aria-label='选择此刻的潮色'>
                  {MOODS.map((item) => {
                    const selected = item.id === mood
                    return (
                      <button
                        key={item.id}
                        type='button'
                        className={cn('tide-pick', selected && 'is-active')}
                        style={moodCssVars(item)}
                        aria-pressed={selected}
                        aria-label={`${item.id}${selected ? '，已选中' : ''}`}
                        onClick={() => onSelect(item.id)}
                      >
                        <span className='tide-pick__tube' aria-hidden='true'>
                          <span className='tide-pick__water' />
                          <span className='tide-pick__glyph'>
                            <MoodGlyph glyph={item.glyph} />
                          </span>
                        </span>
                        <span className='tide-pick__name'>{item.id}</span>
                        <span className='tide-pick__en'>{item.en}</span>
                      </button>
                    )
                  })}
                </div>

                <p
                  className='mood-picker__status'
                  id='tide-mood-status'
                  aria-live='polite'
                >
                  {mood
                    ? `已收好今天的${mood}。想换一种，也可以随时点别的。`
                    : '还没落笔也没关系，不着急。'}
                </p>
              </div>
            </div>
          </div>

          <div
            className='tide-mood__foot tide-enter'
            style={{ '--enter-delay': '0.2s' } as CSSProperties}
          >
            <button type='button' className='tide-quiet-link' onClick={onBack}>
              <ChevronLeft aria-hidden='true' />
              回到封面
            </button>

            <TideButton
              className='btn btn--moon btn--lg tide-mood__next'
              disabled={!mood}
              aria-describedby='tide-mood-status'
              onClick={onNext}
            >
              {mood ? '下一步 · 写下心事' : '先选一种潮色'}
              <ArrowRight aria-hidden='true' />
            </TideButton>
          </div>
        </div>
      </div>
    </section>
  )
}
