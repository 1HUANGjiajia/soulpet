import { useSoulpet } from '@/app/useSoulpet'
import { CompanionReply } from '@/components/companion/CompanionReply'
import { DiaryComposer } from '@/components/journal/DiaryComposer'
import { PageIntro } from '@/components/layout/PageIntro'
import { PageTransition } from '@/components/layout/PageTransition'
import { DisplayText } from '@/components/ui/display-text'
import { usePageTitle } from '@/hooks/usePageTitle'

export function JournalPage() {
  usePageTitle('日记')
  const { entries } = useSoulpet()
  const latestEntryId = entries[0]?.id ?? 'empty'

  return (
    <PageTransition className='page page--journal'>
      <PageIntro
        label='写给今天'
        script='letters to today'
        titleId='journal-title'
        title={
          <>
            <DisplayText text='写一封' />
            <br className='page-intro__br' />
            <DisplayText text='给今天的信。' />
          </>
        }
        lead='不用写得很好，也不用马上想通。先把此刻放在信纸上，剩下的交给时间。'
        aside={
          <p className='page-note'>
            “不必急着把今天过好。先回来，坐一会儿，就已经很好了。”
            <span>岛屿便笺</span>
          </p>
        }
      />

      <div className='page-body paper-surface'>
        <div className='shell-container'>
          <div className='journal-head'>
            <div>
              <p className='kicker kicker--ink'>
                今日信纸 <em>today’s paper</em>
              </p>
              <h2 className='section-heading section-heading--on-light'>
                <DisplayText text='先选一枚潮色，再慢慢落笔。' />
              </h2>
            </div>
            <p className='section-lead section-lead--on-light'>
              盖好印章、写下想说的话，再把信收好。写完后可以立刻请棉花糖回信，也可以只让信留在岸上。
            </p>
          </div>

          <div className='exchange exchange--journal'>
            <DiaryComposer />
            <CompanionReply key={latestEntryId} />
          </div>

          <p className='exchange-footnote'>
            手记只储存在这台设备的浏览器里。只有你亲手点下「请棉花糖回信」，最新的一篇才会通过服务端交给
            DeepSeek；没有寄出时，它哪儿也不会去。
          </p>
        </div>
      </div>
    </PageTransition>
  )
}
