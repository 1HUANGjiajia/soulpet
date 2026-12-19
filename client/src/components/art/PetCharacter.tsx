import { useId } from 'react'
import type { PetBehavior } from '@/types'

interface PetCharacterProps {
  behavior?: PetBehavior
  className?: string
  /** 关闭外圈光晕和星点，用于极小尺寸的头像或性能敏感场景。 */
  effects?: boolean
  /** 方形画布的适配方式：meet 显示完整角色，slice 交给父容器裁切（原有肖像沿用）。 */
  fit?: 'meet' | 'slice'
}

const SPARKLES = [
  { left: '20%', top: '34%', size: 5, delay: '0s', duration: '3.4s' },
  { left: '78%', top: '24%', size: 6, delay: '1.2s', duration: '4.1s' },
  { left: '86%', top: '57%', size: 4, delay: '2.1s', duration: '3.1s' },
  { left: '14%', top: '68%', size: 4, delay: '0.7s', duration: '4.6s' },
  { left: '64%', top: '86%', size: 5, delay: '1.8s', duration: '3.8s' },
  { left: '33%', top: '15%', size: 4, delay: '2.6s', duration: '3.3s' },
]

/**
 * 由原插画分层得到的云鲸角色。
 *
 * 全部图层放在同一个 SVG 的 1400×1400 坐标系里：身体、三档尾巴、两档鱼鳍、
 * 眼睛（睁眼/闭眼/眯眼）、嘴巴、脸颊与星点都是独立节点，方便精确对位和缩放。
 * 身体姿态由 rig 的 CSS transition 负责，临时动作结束后由 PetBehaviorController 回到 base。
 * 所有动画都在 CSS 中完成，不引入额外动画库；prefers-reduced-motion 由全局与局部样式共同处理。
 */
export function PetCharacter({
  behavior = 'idle',
  className,
  effects = true,
  fit = 'meet',
}: PetCharacterProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const scleraId = `pet-sclera-${uid}`
  const irisId = `pet-iris-${uid}`
  const shadeId = `pet-shade-${uid}`
  const blushId = `pet-blush-${uid}`
  const eyeClipId = `pet-eye-clip-${uid}`
  const mouthBlurId = `pet-mouth-blur-${uid}`

  return (
    <div
      className={['pet-character', `pet-character--${behavior}`, className || '']
        .filter(Boolean)
        .join(' ')}
      data-behavior={behavior}
      data-fit={fit}
      aria-hidden='true'
    >
      {effects ? <span className='pet-character__aura' /> : null}

      <svg
        className='pet-character__svg'
        viewBox='0 0 1400 1400'
        preserveAspectRatio={fit === 'slice' ? 'xMidYMid slice' : 'xMidYMid meet'}
        focusable='false'
        role='presentation'
      >
        <defs>
          <radialGradient id={scleraId} cx='48%' cy='38%' r='72%'>
            <stop offset='0%' stopColor='#fbfaf1' />
            <stop offset='55%' stopColor='#e9e9df' />
            <stop offset='100%' stopColor='#c9cec4' />
          </radialGradient>
          <radialGradient id={irisId} cx='35%' cy='28%' r='78%'>
            <stop offset='0%' stopColor='#8cc4b7' />
            <stop offset='32%' stopColor='#4f8a8b' />
            <stop offset='72%' stopColor='#285a62' />
            <stop offset='100%' stopColor='#12333a' />
          </radialGradient>
          <radialGradient id={shadeId} cx='50%' cy='50%' r='50%'>
            <stop offset='0%' stopColor='#7c8d87' stopOpacity='0.44' />
            <stop offset='100%' stopColor='#7c8d87' stopOpacity='0' />
          </radialGradient>
          <radialGradient id={blushId} cx='50%' cy='50%' r='50%'>
            <stop offset='0%' stopColor='#e6a28e' stopOpacity='0.6' />
            <stop offset='100%' stopColor='#e6a28e' stopOpacity='0' />
          </radialGradient>
          <filter id={mouthBlurId} x='-30%' y='-30%' width='160%' height='160%'>
            <feGaussianBlur stdDeviation='2.2' />
          </filter>
          <clipPath id={eyeClipId}>
            <path d='M398 666 C410 642 438 629 465 633 C488 636 504 651 510 670 C498 690 471 701 445 697 C420 693 405 682 398 666 Z' />
          </clipPath>
        </defs>

        <g className='pet-character__rig'>
          <g className='pet-character__float'>
            <g className='pet-character__gesture'>
              <image
                className='pet-character__layer pet-character__layer--body'
                href='/art/pet-whale-body.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />

              {/* 三档尾摆交叉淡入，切换状态时不必重置正在播放的动画相位。 */}
              <image
                className='pet-character__layer pet-character__layer--tail pet-character__tail--calm'
                href='/art/pet-whale-tail.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />
              <image
                className='pet-character__layer pet-character__layer--tail pet-character__tail--active'
                href='/art/pet-whale-tail.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />
              <image
                className='pet-character__layer pet-character__layer--tail pet-character__tail--fast'
                href='/art/pet-whale-tail.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />

              {/* 两档鱼鳍交叉淡入。 */}
              <image
                className='pet-character__layer pet-character__layer--fin pet-character__fin--calm'
                href='/art/pet-whale-fin.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />
              <image
                className='pet-character__layer pet-character__layer--fin pet-character__fin--active'
                href='/art/pet-whale-fin.webp'
                x='0'
                y='0'
                width='1400'
                height='1400'
              />

              <g className='pet-character__face'>
                {/* 眼窝与脸颊的柔光，让独立绘制的眼睛融进原画的质感。 */}
                <ellipse
                  className='pet-character__eye-shadow'
                  cx='452'
                  cy='638'
                  rx='74'
                  ry='30'
                  fill={`url(#${shadeId})`}
                />
                <ellipse
                  className='pet-character__cheek'
                  cx='548'
                  cy='742'
                  rx='72'
                  ry='42'
                  fill={`url(#${blushId})`}
                />

                <g className='pet-character__eyes'>
                  <g className='pet-character__eye-open'>
                    <path
                      className='pet-character__eye-white'
                      d='M398 666 C410 642 438 629 465 633 C488 636 504 651 510 670 C498 690 471 701 445 697 C420 693 405 682 398 666 Z'
                      fill={`url(#${scleraId})`}
                    />
                    <g clipPath={`url(#${eyeClipId})`}>
                      <circle cx='456' cy='667' r='25' fill={`url(#${irisId})`} />
                      <circle cx='456' cy='667' r='11.5' fill='#0c262d' />
                      <circle cx='447' cy='657' r='6' fill='#f7fbf4' />
                      <circle cx='465' cy='677' r='3' fill='#d8f1e8' opacity='0.9' />
                      <path
                        className='pet-character__eye-glint'
                        d='M436 662 C439 653 446 648 454 646 C450 652 448 658 448 665 Z'
                        fill='#ffffff'
                        opacity='0.8'
                      />
                    </g>
                    <path
                      className='pet-character__upper-lid'
                      d='M394 669 C406 644 436 626 465 631 C489 634 507 650 514 673'
                      fill='none'
                      stroke='#2d4549'
                      strokeWidth='5.5'
                      strokeLinecap='round'
                    />
                    <path
                      className='pet-character__lower-lid'
                      d='M402 675 C422 693 466 704 507 677'
                      fill='none'
                      stroke='#778680'
                      strokeWidth='2.2'
                      strokeLinecap='round'
                      opacity='0.55'
                    />
                  </g>

                  <g className='pet-character__eye-closed'>
                    <path
                      d='M402 665 C430 680 467 684 498 668'
                      fill='none'
                      stroke='#2b4449'
                      strokeWidth='4.6'
                      strokeLinecap='round'
                    />
                    <path
                      d='M419 675 L412 684 M441 681 L436 691 M465 683 L467 693 M487 677 L494 685'
                      fill='none'
                      stroke='#3e5558'
                      strokeWidth='2.2'
                      strokeLinecap='round'
                      opacity='0.75'
                    />
                  </g>

                  <g className='pet-character__eye-happy'>
                    <path
                      d='M403 671 C425 650 467 647 497 670'
                      fill='none'
                      stroke='#2b4449'
                      strokeWidth='5'
                      strokeLinecap='round'
                    />
                    <path
                      d='M412 677 L404 685 M442 660 L438 651 M479 660 L484 651 M491 676 L500 684'
                      fill='none'
                      stroke='#3e5558'
                      strokeWidth='2.2'
                      strokeLinecap='round'
                      opacity='0.75'
                    />
                  </g>
                </g>

                {/* 嘴巴图层：闭嘴时保留原画里温柔的微笑线，说话/开心时再叠一层开合。 */}
                <g className='pet-character__mouth pet-character__mouth--talk'>
                  <ellipse cx='316' cy='707' rx='27' ry='15' fill='#213d42' />
                  <ellipse cx='316' cy='714' rx='16' ry='7' fill='#c98f82' opacity='0.78' />
                </g>
                <g className='pet-character__mouth pet-character__mouth--smile'>
                  <path
                    d='M254 692 C286 707 334 716 377 707 C362 742 322 756 288 745 C266 737 253 718 254 692 Z'
                    fill='#213d42'
                  />
                  <ellipse cx='318' cy='731' rx='20' ry='8' fill='#c98f82' opacity='0.72' />
                  <path
                    d='M254 692 C286 707 334 716 377 707'
                    fill='none'
                    stroke='#314c50'
                    strokeWidth='3'
                    strokeLinecap='round'
                    opacity='0.55'
                    filter={`url(#${mouthBlurId})`}
                  />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>

      <span className='pet-character__ripple' />
      {effects ? (
        <span className='pet-character__sparkles'>
          {SPARKLES.map((sparkle, index) => (
            <i
              key={index}
              style={{
                left: sparkle.left,
                top: sparkle.top,
                width: sparkle.size,
                height: sparkle.size,
                animationDelay: sparkle.delay,
                animationDuration: sparkle.duration,
              }}
            />
          ))}
        </span>
      ) : null}
    </div>
  )
}
