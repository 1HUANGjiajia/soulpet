import { NavLink } from 'react-router-dom'
import { Home, MailOpen, PenLine, Sprout } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

function DockIcon({ path }: { path: string }) {
  if (path === '/journal') return <PenLine aria-hidden='true' />
  if (path === '/history') return <MailOpen aria-hidden='true' />
  if (path === '/growth') return <Sprout aria-hidden='true' />
  return <Home aria-hidden='true' />
}

export function MobileDock() {
  return (
    <nav className='mobile-dock' aria-label='移动端导航'>
      <div className='mobile-dock__inner'>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            aria-label={`${item.label}：${item.hint}`}
            className={({ isActive }) =>
              cn('mobile-dock__link', isActive && 'is-active')
            }
          >
            <span className='mobile-dock__icon'>
              <DockIcon path={item.to} />
            </span>
            <span className='mobile-dock__label'>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

