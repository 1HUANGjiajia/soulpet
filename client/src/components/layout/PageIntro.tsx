import type { ReactNode } from 'react'

interface PageIntroProps {
  chapter: string
  kicker: string
  title: ReactNode
  lead?: ReactNode
  aside?: ReactNode
  titleId?: string
}

export function PageIntro({ chapter, kicker, title, lead, aside, titleId }: PageIntroProps) {
  return (
    <header className='page-intro'>
      <div className='page-intro__mark'>
        <span className='chapter-number' aria-hidden='true'>
          {chapter}
        </span>
        <span className='page-intro__rule' aria-hidden='true' />
        <span className='eyebrow page-intro__eyebrow'>{kicker}</span>
      </div>
      <div className='page-intro__body'>
        <div className='page-intro__copy'>
          <h1 className='display-title page-intro__title' id={titleId}>
            {title}
          </h1>
          {lead ? <p className='page-intro__lead'>{lead}</p> : null}
        </div>
        {aside ? <div className='page-intro__aside'>{aside}</div> : null}
      </div>
    </header>
  )
}
