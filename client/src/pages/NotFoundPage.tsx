import { Link } from 'react-router-dom'
import { CompanionPortrait } from '@/components/art/CompanionPortrait'
import { PageTransition } from '@/components/layout/PageTransition'
import { Button } from '@/components/ui/button'
import { usePageTitle } from '@/hooks/usePageTitle'

export function NotFoundPage() {
  usePageTitle('没有找到这页')

  return (
    <PageTransition className='page page--not-found'>
      <div className='shell-container not-found'>
        <div className='not-found__copy'>
          <p className='eyebrow'>LOST IN THE MIST</p>
          <p className='script not-found__no'>404</p>
          <h1 className='display-title'>这条小路，暂时还没有通向任何地方。</h1>
          <p>也许是云太厚，把路藏起来了。回到岛上，棉花糖还在等你。</p>
          <Button asChild size='lg'>
            <Link to='/'>回到岛上</Link>
          </Button>
        </div>
        <div className='not-found__art'>
          <CompanionPortrait mood='平静' level={1} />
        </div>
      </div>
    </PageTransition>
  )
}
