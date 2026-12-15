import { useState } from 'react'
import type { CompanionEcho, DiaryEntry } from '../../types'
import { formatEntryDate } from '../../lib/date'
import { getMoodDefinition, moodCssVars } from '../../lib/moods'
import { ChevronDownIcon, LetterIcon, SparkleIcon } from '../ui/Icons'
import { MoodGlyph } from '../mood/MoodGlyph'
import './journal.css'

interface DiaryArchiveProps {
  entries: DiaryEntry[]
  echoes: Record<string, CompanionEcho>
}

const INITIAL_VISIBLE = 3

export function DiaryArchive({ entries, echoes }: DiaryArchiveProps) {
  const [openEntryId, setOpenEntryId] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const visibleEntries = showAll ? entries : entries.slice(0, INITIAL_VISIBLE)
  const hiddenCount = Math.max(entries.length - INITIAL_VISIBLE, 0)

  return (
    <section className="diary-archive" aria-labelledby="archive-title">
      <div className="diary-archive__head">
        <div>
          <p className="diary-archive__kicker">LETTERS ON THE SHORE</p>
          <h3 id="archive-title">岸边的来信</h3>
        </div>
        <span className="diary-archive__count">
          {entries.length > 0 ? `${entries.length} 封已收好` : '还没有信'}
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="diary-archive__empty">
          <span className="diary-archive__empty-icon" aria-hidden="true">
            <LetterIcon />
          </span>
          <div>
            <p>这里还空着。</p>
            <small>写下第一篇手记后，它会和之后的心事一起，被小岛好好收在这里。</small>
          </div>
        </div>
      ) : (
        <>
          <ul className="diary-archive__list">
            {visibleEntries.map((entry) => {
              const isOpen = openEntryId === entry.id
              const mood = getMoodDefinition(entry.mood)
              const echo = echoes[entry.id]
              const bodyId = `diary-entry-${entry.id}`

              return (
                <li key={entry.id} className={`diary-entry${isOpen ? ' is-open' : ''}`}>
                  <button
                    type="button"
                    className="diary-entry__summary"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? bodyId : undefined}
                    onClick={() => setOpenEntryId(isOpen ? null : entry.id)}
                  >
                    <span className="diary-entry__meta">
                      {mood ? (
                        <span
                          className="diary-entry__mood"
                          style={moodCssVars(mood)}
                        >
                          <MoodGlyph glyph={mood.glyph} />
                          {mood.id}
                        </span>
                      ) : (
                        <span className="diary-entry__mood is-empty">未标心情</span>
                      )}
                      <time dateTime={entry.date || undefined}>
                        {formatEntryDate(entry.date)}
                      </time>
                      {echo ? (
                        <span className="diary-entry__reply-tag">
                          <SparkleIcon />
                          有回信
                        </span>
                      ) : null}
                    </span>
                    <span className="diary-entry__excerpt">{entry.content}</span>
                    <span className="diary-entry__icon" aria-hidden="true">
                      <ChevronDownIcon />
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="diary-entry__body" id={bodyId}>
                      <p className="diary-entry__content">{entry.content}</p>
                      {echo ? (
                        <div className="diary-entry__echo">
                          <div className="diary-entry__echo-head">
                            <SparkleIcon />
                            <span>棉花糖的回信</span>
                            <em>AI 生成</em>
                          </div>
                          <p>{echo.reply}</p>
                          <small>
                            {formatEntryDate(echo.createdAt)}
                            {echo.model ? ` · ${echo.model}` : ''}
                          </small>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>

          {hiddenCount > 0 ? (
            <button
              type="button"
              className="link-quiet diary-archive__more"
              onClick={() => setShowAll((value) => !value)}
              aria-expanded={showAll}
            >
              {showAll ? '收起更早的信' : `展开更早的 ${hiddenCount} 封`}
              <ChevronDownIcon
                style={{ transform: showAll ? 'rotate(180deg)' : undefined }}
              />
            </button>
          ) : null}
        </>
      )}
    </section>
  )
}

