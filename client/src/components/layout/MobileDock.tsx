import { NavLink } from 'react-router-dom'
import { House, MailOpen, PenLine, Sparkles, Waves } from 'lucide-react'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

function DockIcon({ path }: { path: string }) {
  if (path === '/pet-space') return <Sparkles aria-hidden='true' />
  if (path === '/journal') return <PenLine aria-hidden='true' />
  if (path === '/history') return <MailOpen aria-hidden='true' />
  if (path === '/growth') return <Waves aria-hidden='true' />
  return <House aria-hidden='true' />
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
            className={({ isActive }) => cn('mobile-dock__link', isActive && 'is-active')}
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
