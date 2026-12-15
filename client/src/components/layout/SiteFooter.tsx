import { NAV_ITEMS } from '../../lib/navigation'
import { BrandMark } from '../ui/BrandMark'
import { ArrowUpRightIcon } from '../ui/Icons'
import './chrome.css'

export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer__glow" aria-hidden="true" />
      <div className="container site-footer__inner">
        <div className="site-footer__hero">
          <div>
            <p className="site-footer__kicker">SOULPET · 心屿</p>
            <p className="site-footer__tagline">
              让每一种情绪，
              <br />
              <span>都有一个温柔的回应。</span>
            </p>
          </div>
          <a className="site-footer__top" href="#island">
            回到岸边
            <ArrowUpRightIcon />
          </a>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__about">
            <div className="site-footer__brand">
              <BrandMark className="site-footer__mark" />
              <span>soulpet 心屿</span>
            </div>
            <p>
              一座只为你亮着灯的小岛。把心事写下来，交给岛上的小信使棉花糖，让潮汐替你带回一封信。
            </p>
          </div>

          <nav className="site-footer__nav" aria-label="页脚导航">
            <p className="site-footer__label">在岛上</p>
            {NAV_ITEMS.map((item) => (
              <a key={item.id} href={`#${item.id}`}>
                {item.label}
                <span>{item.en}</span>
              </a>
            ))}
          </nav>

          <div className="site-footer__notes">
            <p className="site-footer__label">请放心</p>
            <p>手记与心情保存在这台设备的浏览器里，不会自动上传到云端。</p>
            <p>AI 回信由服务端调用 DeepSeek 生成，只有你主动寄出时才发生。</p>
            <p className="site-footer__boundary">
              SoulPet 不是医疗服务，也不能替代专业心理咨询。如果你或身边的人正处于危险中，请立即联系当地紧急服务或可信任的人。
            </p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>© {year} SoulPet 心屿</span>
          <span>在月夜小岛上，为你留一盏灯。</span>
        </div>
      </div>
    </footer>
  )
}

