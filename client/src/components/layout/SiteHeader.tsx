import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { MoonStar } from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandMark'
import { BreathPause } from './BreathPause'
import { formatTodayLabel } from '@/lib/date'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header
      className={cn(
        'site-header',
        scrolled && 'is-scrolled',
        pathname === '/' && 'is-home',
      )}
    >
      <div className='site-header__inner shell-container'>
        <Link to='/' className='brand-lockup' aria-label='SoulPet 心屿，回到首页'>
          <BrandMark className='brand-lockup__mark' />
          <span className='brand-lockup__word'>SoulPet</span>
          <span className='brand-lockup__divider' aria-hidden='true' />
          <span className='brand-lockup__cn'>心屿</span>
        </Link>

        <nav className='site-nav' aria-label='主导航'>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              aria-label={`${item.label}：${item.hint}`}
              className={({ isActive }) => cn('site-nav__link', isActive && 'is-active')}
            >
              <i className='site-nav__dot' aria-hidden='true' />
              <span className='site-nav__label'>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className='site-header__tools'>
          <span className='site-header__date'>
            <MoonStar aria-hidden='true' />
            {formatTodayLabel()}
          </span>
          <BreathPause triggerClassName='header-pause' showLabel />
        </div>
      </div>
    </header>
  )
}
