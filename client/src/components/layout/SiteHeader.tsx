import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Sun } from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandMark'
import { BreathPause } from './BreathPause'
import { formatTodayLabel } from '@/lib/date'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export function SiteHeader() {
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 28)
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
          <span className='brand-lockup__seal'>心屿</span>
        </Link>

        <nav className='site-nav' aria-label='主导航'>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              aria-label={`${item.label}：${item.hint}`}
              className={({ isActive }) =>
                cn('site-nav__link', isActive && 'is-active')
              }
            >
              <span className='site-nav__chapter' aria-hidden='true'>
                {item.chapter}
              </span>
              <span className='site-nav__label'>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className='site-header__tools'>
          <span className='site-header__date'>
            <Sun aria-hidden='true' />
            {formatTodayLabel()}
          </span>
          <BreathPause triggerClassName='header-round-button' showLabel />
        </div>
      </div>
    </header>
  )
}

