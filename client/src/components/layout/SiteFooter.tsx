import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { BrandMark } from '@/components/brand/BrandMark'
import { DisplayText } from '@/components/ui/display-text'
import { NAV_ITEMS } from '@/lib/navigation'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className='site-footer'>
      <div className='site-footer__glow' aria-hidden='true' />
      <div className='shell-container site-footer__inner'>
        <div className='site-footer__lead'>
          <div>
            <p className='kicker'>SoulPet 心屿 <em>an island that writes back</em></p>
            <p className='site-footer__tagline'>
              <DisplayText text='让每一种情绪，' />
              <br />
              <span>
                <DisplayText text='都在潮汐里得到回声。' />
              </span>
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
              <span className='brand-lockup__divider' aria-hidden='true' />
              <span className='brand-lockup__cn'>心屿</span>
            </div>
            <p>
              一座在蓝调时刻亮灯的夜光浮岛。把今天的心情写下来，交给会回信的云鲸棉花糖；不必急着好起来，先在这里靠一会儿。
            </p>
          </div>

          <nav className='site-footer__nav' aria-label='页脚导航'>
            <p className='site-footer__label'>岛上的去处</p>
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
            <Link to='/memories' className='site-footer__memory'>
              岛屿记忆收藏
              <ArrowUpRight aria-hidden='true' />
            </Link>
            <p className='site-footer__boundary'>
              SoulPet 不是医疗服务，也不能替代专业心理咨询。如果你或身边的人正处在危险中，请立即联系当地紧急服务或可信任的人。
            </p>
          </div>
        </div>

        <div className='site-footer__bottom'>
          <span>© {year} SoulPet 心屿</span>
          <span>愿你今天的潮汐，都有人接住。</span>
        </div>
      </div>
    </footer>
  )
}
