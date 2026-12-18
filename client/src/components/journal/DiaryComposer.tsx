import { useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Lock, PenLine, Sparkles } from 'lucide-react'
import { useSoulpet } from '@/app/useSoulpet'
import { MoodPicker } from '@/components/mood/MoodPicker'
import { MoodGlyph } from '@/components/mood/MoodGlyph'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useDiaryDraft } from '@/hooks/useDiaryDraft'
import { formatTime, formatTodayLabel } from '@/lib/date'
import { MAX_DIARY_CHARS } from '@/lib/storage'
import { getMoodDefinition, moodCssVars } from '@/lib/moods'
import { cn } from '@/lib/utils'

interface DiaryComposerProps {
  /** 首页已在「今日潮汐」选过心情，信纸内不再重复一组印章。 */
  showMoodPicker?: boolean
}

export function DiaryComposer({ showMoodPicker = true }: DiaryComposerProps) {
  const { todayMood, diariesReadable, diaryError, saveDiary } = useSoulpet()
  const draft = useDiaryDraft()
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const moodDefinition = getMoodDefinition(todayMood)

  let draftLabel = '草稿会自动收好'
  if (draft.status === 'saving') draftLabel = '正在收好草稿…'
  if (draft.status === 'saved') {
    draftLabel = draft.updatedAt
      ? `草稿已自动收好 · ${formatTime(draft.updatedAt)}`
      : '草稿已自动收好'
  }
  if (draft.status === 'error') draftLabel = '草稿这次没能收存，先别急着离开页面'

  const handleChange = (value: string) => {
    draft.change(value)
    setError(null)
    setSaved(null)
  }

  const submitDiary = () => {
    if (!draft.content.trim()) return

    setError(null)
    const result = saveDiary(draft.content)

    if (!result.ok) {
      setSaved(null)
      setError(result.message)
      return
    }

    draft.reset()
    setSaved('收好了。它已经交给潮水；想听回音，就请棉花糖读一读。')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitDiary()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      submitDiary()
    }
  }

  return (
    <form
      className='diary-composer'
      id='diary-composer'
      aria-labelledby='diary-composer-title'
      onSubmit={handleSubmit}
    >
      <div className='diary-composer__head'>
        <div>
          <p className='kicker kicker--ink'>
            写给今天 <em>a letter to today</em>
          </p>
          <h2 className='diary-composer__title' id='diary-composer-title'>
            <span className='lishu-seg'>给今天的自己<span className='lishu-punct'>，</span></span><span className='lishu-seg'>留一封信</span>
          </h2>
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
            <span className='diary-stamp is-empty' title='还没有选择今天的心情'>
              <Sparkles aria-hidden='true' />
              未选潮色
            </span>
          )}
        </div>
      </div>

      <p className='diary-composer__prompt' id='diary-prompt'>
        今天有什么事情让你印象深刻？开心也好，难过也好，都值得被轻轻记下来。
      </p>

      {showMoodPicker ? (
        <MoodPicker
          variant='paper'
          title='给这封信盖一枚心情印章'
          className='diary-composer__mood'
        />
      ) : null}

      {!diariesReadable ? (
        <p className='diary-composer__notice is-error' role='alert'>
          {diaryError ??
            '本机里的旧日记暂时无法读取。为了保护原来的内容，已暂停保存新的手记。'}
        </p>
      ) : null}

      <div className='diary-composer__sheet'>
        <label className='sr-only' htmlFor='letter-editor'>
          写下今天的心事
        </label>
        <Textarea
          id='letter-editor'
          className='diary-composer__textarea'
          value={draft.content}
          onChange={(event) => handleChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='亲爱的自己，今天……'
          maxLength={MAX_DIARY_CHARS}
          rows={9}
          spellCheck={false}
          aria-describedby='diary-prompt diary-count'
        />
        <div className='diary-composer__meta'>
          <span className={cn('diary-composer__draft', draft.status === 'error' && 'is-error')}>
            {draftLabel}
          </span>
          <span id='diary-count'>
            {draft.content.length} / {MAX_DIARY_CHARS}
          </span>
        </div>
      </div>

      <div className='diary-composer__footer'>
        <p className='diary-composer__privacy'>
          <Lock aria-hidden='true' />
          手记只保存在这台设备
        </p>
        <div className='diary-composer__actions'>
          <span className='diary-composer__shortcut'>Ctrl / ⌘ + Enter</span>
          <Button type='submit' size='lg' disabled={!draft.content.trim() || !diariesReadable}>
            <PenLine aria-hidden='true' />
            收好这封信
          </Button>
        </div>
      </div>

      {saved ? (
        <p className='diary-composer__notice is-success' role='status'>
          {saved}
        </p>
      ) : null}
      {error ? (
        <p className='diary-composer__notice is-error' role='alert'>
          {error}
        </p>
      ) : null}
    </form>
  )
}
