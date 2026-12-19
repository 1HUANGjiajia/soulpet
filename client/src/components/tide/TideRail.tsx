import { BrandMark } from '@/components/brand/BrandMark'
import { TIDE_RAIL_STEPS } from '@/lib/tideFlow'
import { cn } from '@/lib/utils'

/**
 * 内页顶部的静态品牌与进度标记。
 * 品牌不可点击，整条进度只做展示，不用一组导航按钮分散每一步的唯一主动作。
 */
export function TideRail({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div className='tide-rail'>
      <div className='brand-lockup tide-rail__brand' aria-label='SoulPet 心屿'>
        <BrandMark className='brand-lockup__mark' />
        <span className='brand-lockup__word'>SoulPet</span>
        <span className='brand-lockup__divider' aria-hidden='true' />
        <span className='brand-lockup__cn'>心屿</span>
      </div>

      <ol className='tide-rail__steps' aria-label='潮汐来信的进度'>
        {TIDE_RAIL_STEPS.map((item) => {
          const active = item.id === current
          return (
            <li
              key={item.step}
              className={cn('tide-rail__step', active && 'is-current')}
              aria-current={active ? 'step' : undefined}
            >
              <span className='tide-rail__num'>0{item.id}</span>
              <span className='tide-rail__name'>{item.label}</span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
