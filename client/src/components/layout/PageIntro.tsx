import type { ReactNode } from 'react'

interface PageIntroProps {
  label: string
  script?: string
  title: ReactNode
  lead?: ReactNode
  aside?: ReactNode
  titleId?: string
}

export function PageIntro({ label, script, title, lead, aside, titleId }: PageIntroProps) {
  return (
    <header className='page-intro'>
      <div className='page-intro__art' aria-hidden='true' />
      <div className='page-intro__glow' aria-hidden='true' />
      <div className='shell-container page-intro__inner'>
        <p className='kicker page-intro__kicker'>
          <span>{label}</span>
          {script ? <em>{script}</em> : null}
        </p>
        <div className='page-intro__grid'>
          <h1 className='page-intro__title' id={titleId}>
            {title}
          </h1>
          <div className='page-intro__side'>
            {lead ? <p className='page-intro__lead'>{lead}</p> : null}
            {aside ? <div className='page-intro__aside'>{aside}</div> : null}
          </div>
        </div>
      </div>
      <div className='page-intro__horizon' aria-hidden='true' />
    </header>
  )
}
