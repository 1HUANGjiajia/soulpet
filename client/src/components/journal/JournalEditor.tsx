import { useEffect, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { MoodId } from '../../types'
import type { SaveDiaryResult } from '../../hooks/useSoulpetVault'
import { formatTime, formatTodayLabel } from '../../lib/date'
import { getMoodDefinition, moodCssVars } from '../../lib/moods'
import { MAX_DIARY_CHARS, clearDraft, loadDraft, saveDraft } from '../../lib/storage'
import { LockIcon, PenIcon, SparkleIcon } from '../ui/Icons'
import { MoodGlyph } from '../mood/MoodGlyph'
import './journal.css'

interface JournalEditorProps {
  todayMood: MoodId | null
  diariesReadable: boolean
  diaryError: string | null
  onSave: (content: string) => SaveDiaryResult
}

type DraftState = 'idle' | 'saved' | 'error'

export function JournalEditor({
  todayMood,
  diariesReadable,
  diaryError,
  onSave,
}: JournalEditorProps) {
  const [initialDraft] = useState(() => loadDraft())
  const [content, setContent] = useState(initialDraft?.content ?? '')
  const [draftState, setDraftState] = useState<DraftState>(
    initialDraft?.content?.trim() ? 'saved' : 'idle',
  )
  const [draftUpdatedAt, setDraftUpdatedAt] = useState<string | null>(
    initialDraft?.updatedAt ?? null,
  )
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const todayMoodDefinition = getMoodDefinition(todayMood)
  const dateLabel = formatTodayLabel()

  useEffect(() => {
    if (!content.trim()) return

    const timeout = window.setTimeout(() => {
      const updatedAt = new Date().toISOString()
      try {
        saveDraft({ content, updatedAt })
        setDraftState('saved')
        setDraftUpdatedAt(updatedAt)
      } catch {
        setDraftState('error')
      }
    }, 600)

    return () => window.clearTimeout(timeout)
  }, [content])

  const handleContentChange = (value: string) => {
    setContent(value)
    setError(null)
    setSavedNotice(null)

    if (!value.trim()) {
      clearDraft()
      setDraftState('idle')
      setDraftUpdatedAt(null)
    }
  }

  const submitDiary = () => {
    if (!content.trim()) return

    setError(null)
    const result = onSave(content)

    if (!result.ok) {
      setSavedNotice(null)
      setError(result.message)
      return
    }

    clearDraft()
    setContent('')
    setDraftState('idle')
    setDraftUpdatedAt(null)
    setSavedNotice(
      '收好了。小岛已经替你把这份心情放进岸边；想听回信，就把它交给棉花糖。',
    )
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

  let draftLabel = '草稿会自动收存'
  if (draftState === 'saved') {
    draftLabel = draftUpdatedAt
      ? `草稿已自动收存 · ${formatTime(draftUpdatedAt)}`
      : '草稿已自动收存'
  } else if (draftState === 'error') {
    draftLabel = '草稿暂时没能收存'
  }

  return (
    <form className="letter-card" onSubmit={handleSubmit}>
      <div className="letter-card__head">
        <div>
          <p className="letter-card__kicker">A LETTER TO YOURSELF</p>
          <h3 className="letter-card__title">写给今天的自己</h3>
        </div>
        <div className="letter-card__date">
          <span className="letter-card__date-day">{dateLabel}</span>
          <span
            className={`letter-card__stamp${todayMoodDefinition ? ' is-set' : ''}`}
            style={todayMoodDefinition ? moodCssVars(todayMoodDefinition) : undefined}
            title="今日心情邮戳"
          >
            {todayMoodDefinition ? (
              <MoodGlyph glyph={todayMoodDefinition.glyph} />
            ) : (
              <SparkleIcon />
            )}
            <span>{todayMoodDefinition?.id ?? '未盖邮戳'}</span>
          </span>
        </div>
      </div>

      <p className="letter-card__prompt" id="diary-prompt">
        今天有什么事情让你印象深刻？开心也好，难过也好，都值得被温柔记录。
      </p>

      {!diariesReadable ? (
        <p className="letter-card__error" role="alert">
          {diaryError ??
            '本机里的旧日记暂时无法读取。为了保护原来的内容，已暂停保存新的手记。'}
        </p>
      ) : null}

      <label className="sr-only" htmlFor="diary-editor">
        写下今天的心事
      </label>
      <textarea
        id="diary-editor"
        className="letter-card__textarea"
        value={content}
        onChange={(event) => handleContentChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="亲爱的自己，今天……"
        maxLength={MAX_DIARY_CHARS}
        rows={9}
        aria-describedby="diary-prompt diary-count"
        spellCheck="false"
      />

      <div className="letter-card__meta">
        <span className={`letter-card__draft is-${draftState}`}>{draftLabel}</span>
        <span className="letter-card__count" id="diary-count">
          {content.length} / {MAX_DIARY_CHARS}
        </span>
      </div>

      <div className="letter-card__footer">
        <p className="letter-card__privacy">
          <LockIcon />
          手记只保存在这台设备
        </p>
        <div className="letter-card__actions">
          <span className="letter-card__shortcut">Ctrl / ⌘ + Enter</span>
          <button
            type="submit"
            className="btn btn--ink"
            disabled={!content.trim() || !diariesReadable}
          >
            <PenIcon />
            收好这篇心事
          </button>
        </div>
      </div>

      {savedNotice ? (
        <p className="letter-card__success" role="status">
          {savedNotice}
        </p>
      ) : null}
      {error ? (
        <p className="letter-card__error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}
