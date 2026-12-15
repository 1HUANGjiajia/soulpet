import { useEffect, useState } from 'react'
import { formatTodayLabel } from '../../lib/date'
import { NAV_ITEMS } from '../../lib/navigation'
import { BrandMark } from '../ui/BrandMark'
import { MoonIcon } from '../ui/Icons'
import './chrome.css'

interface SiteHeaderProps {
  activeId: string
}

export function SiteHeader({ activeId }: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container site-header__inner">
        <a className="brand" href="#island" aria-label="SoulPet 心屿，回到岛屿">
          <BrandMark className="brand__mark" />
          <span className="brand__word">soulpet</span>
          <span className="brand__seal">心屿</span>
        </a>

        <nav className="site-nav" aria-label="主导航">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`site-nav__link${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="site-header__meta">
          <span className="site-header__date">
            <MoonIcon />
            <span>{formatTodayLabel()}</span>
          </span>
        </div>
      </div>
    </header>
  )
}

