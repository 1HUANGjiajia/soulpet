import { useSoulpet } from '@/app/useSoulpet'
import { CompanionReply } from '@/components/companion/CompanionReply'
import { DiaryComposer } from '@/components/journal/DiaryComposer'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { usePageTitle } from '@/hooks/usePageTitle'

export function JournalPage() {
  usePageTitle('日记')
  const { entries } = useSoulpet()
  const latestEntryId = entries[0]?.id ?? 'empty'

  return (
    <PageTransition className='page page--journal'>
      <div className='page-glow page-glow--peach' aria-hidden='true' />
      <div className='shell-container page-shell'>
        <PageIntro
          chapter='02'
          kicker='LETTERS TO TODAY'
          titleId='journal-title'
          title={
            <>
              写一封给<span>今天的信</span>。
            </>
          }
          lead='不用写得很好，也不用马上想通。先把此刻放在这里，剩下的交给时间。'
          aside={
            <p className='page-intro__aside-note'>
              “不必急着把今天过好。先回来，坐一会儿，就已经很好了。”
              <span>岛屿便笺</span>
            </p>
          }
        />

        <div className='journal-layout'>
          <DiaryComposer />
          <CompanionReply key={latestEntryId} />
        </div>

        <p className='page-footnote'>
          手记只储存在这台设备的浏览器里。只有你亲手点下「请棉花糖回信」，最新的一篇才会通过服务端交给 DeepSeek。
        </p>
      </div>
    </PageTransition>
  )
}
