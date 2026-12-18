import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandMark'
import { NAV_ITEMS } from '@/lib/navigation'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className='site-footer'>
      <div className='site-footer__glow' aria-hidden='true' />
      <div className='shell-container site-footer__inner'>
        <div className='site-footer__lead'>
          <div>
            <p className='eyebrow site-footer__eyebrow'>SOULPET · 心屿</p>
            <p className='site-footer__tagline'>
              让每一种情绪，
              <br />
              <span>都有一个温柔的回应。</span>
            </p>
          </div>
          <Link to='/' className='site-footer__top'>
            回到岛上
            <ArrowUpRight aria-hidden='true' />
          </Link>
        </div>

        <div className='site-footer__grid'>
          <div className='site-footer__about'>
            <div className='brand-lockup brand-lockup--footer'>
              <BrandMark className='brand-lockup__mark' />
              <span className='brand-lockup__word'>SoulPet</span>
              <span className='brand-lockup__seal'>心屿</span>
            </div>
            <p>
              一座漂浮在云海上的小花园。把今天的心情写下来，交给会回信的云鹿棉花糖；不必急着好起来，先在这里坐一会儿。
            </p>
          </div>

          <nav className='site-footer__nav' aria-label='页脚导航'>
            <p className='site-footer__label'>岛上的门</p>
            {NAV_ITEMS.map((item) => (
              <Link key={item.to} to={item.to}>
                <span>{item.label}</span>
                <small>{item.en}</small>
              </Link>
            ))}
          </nav>

          <div className='site-footer__notes'>
            <p className='site-footer__label'>请放心</p>
            <p>手记和心情只保存在这台设备的浏览器里，不会自动上传云端。</p>
            <p>AI 回信由服务端代理 DeepSeek 生成，只有你亲手寄出时才会发生。</p>
            <p className='site-footer__boundary'>
              SoulPet 不是医疗服务，也不能替代专业心理咨询。如果你或身边的人正处在危险中，请立即联系当地紧急服务或可信任的人。
            </p>
          </div>
        </div>

        <div className='site-footer__bottom'>
          <span>© {year} SoulPet 心屿</span>
          <span>愿你今天的天气，都有人接住。</span>
        </div>
      </div>
    </footer>
  )
}

