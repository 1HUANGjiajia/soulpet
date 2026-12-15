import { NAV_ITEMS } from '../../lib/navigation'
import { GrowthIcon, IslandIcon, LetterIcon, TideIcon } from '../ui/Icons'
import './chrome.css'

interface MobileDockProps {
  activeId: string
}

function iconFor(id: string) {
  if (id === 'mood') return <TideIcon />
  if (id === 'journal') return <LetterIcon />
  if (id === 'growth') return <GrowthIcon />
  return <IslandIcon />
}

export function MobileDock({ activeId }: MobileDockProps) {
  return (
    <nav className="mobile-dock" aria-label="移动端导航">
      <div className="mobile-dock__inner">
        {NAV_ITEMS.map((item) => {
          const isActive = activeId === item.id
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`mobile-dock__item${isActive ? ' is-active' : ''}`}
              aria-current={isActive ? 'location' : undefined}
            >
              <span className="mobile-dock__icon" aria-hidden="true">
                {iconFor(item.id)}
              </span>
              <span className="mobile-dock__label">{item.label}</span>
            </a>
          )
        })}
      </div>
    </nav>
  )
}

