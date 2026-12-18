import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { PageTransition } from '@/components/layout/PageTransition'
import { DisplayText } from '@/components/ui/display-text'
import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('没有找到这页')

  return (
    <PageTransition className='page page--not-found'>
      <div className='not-found'>
        <div className='not-found__art' aria-hidden='true'>
          <img src='/art/companion-whale.webp' alt='' />
        </div>
        <div className='not-found__veil' aria-hidden='true' />
        <div className='shell-container not-found__inner'>
          <p className='script not-found__code'>404 · lost in the tide</p>
          <h1 className='not-found__title'>
            <DisplayText text='这片潮水，' />
            <br className='not-found__br' />
            <DisplayText text='暂时还没有名字。' />
          </h1>
          <p className='not-found__lead'>
            也许是雾太浓，把路藏起来了。回到岛上，棉花糖还亮着灯等你。
          </p>
          <Link to='/' className='btn btn--moon btn--lg'>
            回到岛上
            <ArrowUpRight aria-hidden='true' />
          </Link>
        </div>
      </div>
    </PageTransition>
  )
}
