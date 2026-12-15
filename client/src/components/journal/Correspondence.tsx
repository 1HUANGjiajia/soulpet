import type { CompanionEcho, DiaryEntry, MoodId } from '../../types'
import type { ActionResult, SaveDiaryResult } from '../../hooks/useSoulpetVault'
import { SectionIntro } from '../ui/SectionIntro'
import { Reveal } from '../ui/Reveal'
import { SparkleIcon } from '../ui/Icons'
import { JournalEditor } from './JournalEditor'
import { DiaryArchive } from './DiaryArchive'
import { CompanionPanel } from './CompanionPanel'
import './journal.css'

interface CorrespondenceProps {
  entries: DiaryEntry[]
  todayMood: MoodId | null
  echoes: Record<string, CompanionEcho>
  diariesReadable: boolean
  diaryError: string | null
  onSave: (content: string) => SaveDiaryResult
  onRecordEcho: (entryId: string, echo: CompanionEcho) => ActionResult
}

export function Correspondence({
  entries,
  todayMood,
  echoes,
  diariesReadable,
  diaryError,
  onSave,
  onRecordEcho,
}: CorrespondenceProps) {
  const latestEntry = entries[0] ?? null

  return (
    <section className="correspondence" id="journal" aria-labelledby="journal-title">
      <div className="container">
        <Reveal>
          <SectionIntro
            titleId="journal-title"
            index="02"
            kicker="Letters & echoes"
            title={
              <>
                把今天写成信，
                <br />
                让潮汐带回<span className="accent-coral">回音</span>。
              </>
            }
            note={
              <>
                写下的话只保存在浏览器里。只有你亲手点下「请棉花糖回信」，
                <strong>最新的一篇手记</strong>才会发送给 DeepSeek。
              </>
            }
          />
        </Reveal>

        <div className="correspondence__grid">
          <Reveal className="correspondence__editor">
            <JournalEditor
              todayMood={todayMood}
              diariesReadable={diariesReadable}
              diaryError={diaryError}
              onSave={onSave}
            />
          </Reveal>

          <Reveal className="correspondence__companion" delay={0.08}>
            <CompanionPanel
              key={latestEntry?.id ?? 'no-letter'}
              entry={latestEntry}
              echoes={echoes}
              onRecordEcho={onRecordEcho}
            />
            <figure className="correspondence__postscript">
              <SparkleIcon className="correspondence__postscript-star" />
              <blockquote>
                不必急着把今天过好。
                <br />
                先回来，坐一会儿，就已经很好了。
              </blockquote>
              <figcaption>岛屿便笺</figcaption>
            </figure>
          </Reveal>

          <Reveal className="correspondence__archive" delay={0.04}>
            <DiaryArchive entries={entries} echoes={echoes} />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
