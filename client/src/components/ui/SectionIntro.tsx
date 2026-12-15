import type { ReactNode } from 'react'

interface SectionIntroProps {
  titleId: string
  index: string
  kicker: string
  title: ReactNode
  note?: ReactNode
}

export function SectionIntro({ titleId, index, kicker, title, note }: SectionIntroProps) {
  return (
    <header className="section-intro">
      <div className="section-intro__main">
        <p className="section-intro__meta">
          <span className="section-intro__index">{index}</span>
          <span className="section-intro__rule" aria-hidden="true" />
          <span className="section-intro__kicker">{kicker}</span>
        </p>
        <h2 className="section-intro__title" id={titleId}>
          {title}
        </h2>
      </div>
      {note ? <p className="section-intro__note">{note}</p> : null}
    </header>
  )
}

