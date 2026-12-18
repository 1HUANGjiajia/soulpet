import type { MoodId } from '@/types'
import { CloudDeer } from './CloudDeer'

interface GardenIslandSceneProps {
  mood: MoodId
  level: number
  className?: string
}

const ARCH_PATH =
  'M 132 850 L 132 342 C 132 175 284 36 380 36 C 476 36 628 175 628 342 L 628 850 Z'
const INNER_ARCH_PATH =
  'M 146 837 L 146 346 C 146 188 291 52 380 52 C 469 52 614 188 614 346 L 614 837'

const STARS = [
  { x: 90, y: 110, r: 1.2, o: 0.55, d: '0s' },
  { x: 160, y: 78, r: 0.9, o: 0.45, d: '1.2s' },
  { x: 266, y: 84, r: 1.5, o: 0.62, d: '2.1s' },
  { x: 312, y: 170, r: 0.9, o: 0.45, d: '0.7s' },
  { x: 79, y: 196, r: 1, o: 0.4, d: '1.8s' },
  { x: 468, y: 90, r: 1.2, o: 0.5, d: '2.6s' },
  { x: 544, y: 166, r: 1, o: 0.42, d: '0.4s' },
  { x: 586, y: 286, r: 1.2, o: 0.4, d: '1.4s' },
  { x: 146, y: 292, r: 0.9, o: 0.38, d: '2.3s' },
  { x: 440, y: 160, r: 0.8, o: 0.4, d: '3s' },
]

const FIREFLIES = [
  { x: 250, y: 560, r: 2.1, color: '#ffd897', d: '0s', dur: '6.5s' },
  { x: 438, y: 548, r: 1.6, color: '#ffd897', d: '1.5s', dur: '7.5s' },
  { x: 468, y: 622, r: 1.5, color: '#b7ead8', d: '2.4s', dur: '6s' },
  { x: 232, y: 646, r: 1.4, color: '#b7ead8', d: '0.8s', dur: '8s' },
  { x: 520, y: 590, r: 1.8, color: '#ffd897', d: '3.1s', dur: '7s' },
  { x: 154, y: 620, r: 1.3, color: '#ffd897', d: '2s', dur: '6.2s' },
  { x: 596, y: 688, r: 1.5, color: '#b7ead8', d: '1.1s', dur: '7.8s' },
]

const GROWTH_FIREFLIES = [
  { x: 300, y: 420, r: 1.4, color: '#ffe0a8', d: '0.3s', dur: '6s' },
  { x: 432, y: 392, r: 1.2, color: '#c7efe0', d: '1.7s', dur: '7s' },
  { x: 420, y: 478, r: 1.3, color: '#ffe0a8', d: '2.6s', dur: '6.4s' },
  { x: 292, y: 498, r: 1.1, color: '#c7efe0', d: '1s', dur: '8s' },
]

const GROUND_FLOWERS = [
  { x: 122, y: 688, scale: 0.96, color: '#e9a58d', delay: '0s', stem: true },
  { x: 154, y: 712, scale: 0.82, color: '#f0cf9d', delay: '0.5s', stem: true },
  { x: 194, y: 694, scale: 0.76, color: '#d8b6d1', delay: '1s', stem: true },
  { x: 226, y: 722, scale: 0.72, color: '#f5e0bb', delay: '1.5s', stem: true },
  { x: 276, y: 706, scale: 0.65, color: '#e9a58d', delay: '0.8s', stem: true },
  { x: 328, y: 728, scale: 0.58, color: '#f5e0bb', delay: '1.3s', stem: true },
  { x: 442, y: 722, scale: 0.68, color: '#d8b6d1', delay: '0.2s', stem: true },
  { x: 486, y: 700, scale: 0.78, color: '#f0cf9d', delay: '1.1s', stem: true },
  { x: 526, y: 724, scale: 0.7, color: '#e9a58d', delay: '1.9s', stem: true },
  { x: 570, y: 696, scale: 0.84, color: '#f5e0bb', delay: '0.7s', stem: true },
  { x: 612, y: 716, scale: 0.7, color: '#d8b6d1', delay: '1.6s', stem: true },
  { x: 640, y: 688, scale: 0.62, color: '#e9a58d', delay: '2.2s', stem: true },
]

const TREE_BLOSSOMS = [
  { x: 482, y: 424, scale: 0.86, color: '#f1c7b3', delay: '0s' },
  { x: 536, y: 388, scale: 0.68, color: '#f3d6a5', delay: '0.9s' },
  { x: 592, y: 422, scale: 0.84, color: '#f1c7b3', delay: '1.6s' },
  { x: 634, y: 478, scale: 0.7, color: '#f3d6a5', delay: '0.5s' },
  { x: 518, y: 486, scale: 0.7, color: '#f3d6a5', delay: '2.1s' },
  { x: 568, y: 530, scale: 0.6, color: '#f1c7b3', delay: '1.2s' },
  { x: 660, y: 520, scale: 0.6, color: '#f1c7b3', delay: '2.5s' },
]

function GardenBlossom({
  x,
  y,
  scale = 1,
  color,
  delay = '0s',
  stem = false,
}: {
  x: number
  y: number
  scale?: number
  color: string
  delay?: string
  stem?: boolean
}) {
  return (
    <g
      className='garden-flower'
      transform={`translate(${x} ${y}) scale(${scale})`}
      style={{ animationDelay: delay }}
    >
      {stem ? (
        <>
          <path
            d='M 0 12 C -1 7 1 3 2 -2'
            fill='none'
            stroke='#71927d'
            strokeWidth='1.4'
            strokeLinecap='round'
          />
          <path d='M 0 7 C -6 7 -9 4 -10 1 C -5 1 -2 3 0 7 Z' fill='#7b9c86' opacity='.85' />
          <path d='M 1 4 C 6 3 9 0 10 -3 C 5 -3 2 -1 1 4 Z' fill='#8cab8e' opacity='.8' />
        </>
      ) : null}
      <circle r='10' fill={color} opacity='.16' />
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse
          key={angle}
          cx='0'
          cy='-5'
          rx='3.1'
          ry='4.8'
          fill={color}
          transform={`rotate(${angle})`}
          opacity='.93'
        />
      ))}
      <circle r='2.1' fill='#f1d39e' />
    </g>
  )
}

function GardenLantern({
  x,
  y,
  cord = 28,
  scale = 1,
  delay = '0s',
}: {
  x: number
  y: number
  cord?: number
  scale?: number
  delay?: string
}) {
  return (
    <g className='garden-lantern' transform={`translate(${x} ${y}) scale(${scale})`}>
      <line
        x1='0'
        y1={-cord}
        x2='0'
        y2='-11'
        stroke='#44594d'
        strokeWidth='1.2'
        strokeLinecap='round'
        opacity='.6'
      />
      <circle
        cy='0'
        r='24'
        fill='#ffd592'
        opacity='.15'
        className='garden-lantern__glow'
        style={{ animationDelay: delay }}
      />
      <path d='M -6 -11 Q 0 -15 6 -11' fill='none' stroke='#b58b61' strokeWidth='2.4' strokeLinecap='round' />
      <rect x='-6.5' y='-10' width='13' height='19' rx='6.5' fill='#f7d79e' />
      <path d='M -4.5 9 L 4.5 9' stroke='#ae845f' strokeWidth='2.1' strokeLinecap='round' />
      <circle cx='-1.8' cy='-3' r='1.4' fill='#fff6e3' opacity='.8' />
    </g>
  )
}

export function GardenIslandScene({ mood, level, className }: GardenIslandSceneProps) {
  const extraFireflies = Math.min(Math.max(level - 1, 0), GROWTH_FIREFLIES.length)

  return (
    <svg
      className={`garden-island ${className ?? ''}`}
      viewBox='0 0 760 940'
      role='img'
      aria-labelledby='garden-island-title'
    >
      <title id='garden-island-title'>
        晨雾里的浮岛花园：云鹿棉花糖站在开满花的岛上，身后有玻璃花房、老树和一扇晨光拱门。
      </title>
      <defs>
        <clipPath id='gs-arch-clip'>
          <path d={ARCH_PATH} />
        </clipPath>
        <linearGradient id='gs-sky' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#fdf5e7' />
          <stop offset='42%' stopColor='#f8e1cc' />
          <stop offset='76%' stopColor='#efe0d3' />
          <stop offset='100%' stopColor='#e5e6d9' />
        </linearGradient>
        <radialGradient id='gs-sun' cx='45%' cy='38%' r='58%'>
          <stop offset='0%' stopColor='#fff9e9' />
          <stop offset='56%' stopColor='#f4d5a8' />
          <stop offset='100%' stopColor='#e7b58a' />
        </radialGradient>
        <radialGradient id='gs-sun-glow' cx='50%' cy='50%' r='50%'>
          <stop offset='0%' stopColor='#f7d6a8' stopOpacity='.52' />
          <stop offset='48%' stopColor='#f2c29a' stopOpacity='.22' />
          <stop offset='100%' stopColor='#f2c29a' stopOpacity='0' />
        </radialGradient>
        <linearGradient id='gs-hill' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#6e9582' />
          <stop offset='100%' stopColor='#3f685b' />
        </linearGradient>
        <linearGradient id='gs-ground' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#a5c1a5' />
          <stop offset='48%' stopColor='#779b83' />
          <stop offset='100%' stopColor='#557c6c' />
        </linearGradient>
        <linearGradient id='gs-cliff' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#31565a' />
          <stop offset='100%' stopColor='#1b343e' />
        </linearGradient>
        <linearGradient id='gs-trunk' x1='0' y1='0' x2='1' y2='0'>
          <stop offset='0%' stopColor='#5c4439' />
          <stop offset='100%' stopColor='#3b2f2b' />
        </linearGradient>
        <radialGradient id='gs-canopy' cx='36%' cy='28%' r='82%'>
          <stop offset='0%' stopColor='#6f9c84' />
          <stop offset='58%' stopColor='#4f7b69' />
          <stop offset='100%' stopColor='#335f54' />
        </radialGradient>
        <radialGradient id='gs-canopy-deep' cx='40%' cy='30%' r='82%'>
          <stop offset='0%' stopColor='#507c69' />
          <stop offset='100%' stopColor='#294f48' />
        </radialGradient>
        <linearGradient id='gs-glass' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#fbf0d9' stopOpacity='.82' />
          <stop offset='100%' stopColor='#aac7b7' stopOpacity='.68' />
        </linearGradient>
        <linearGradient id='gs-house-wall' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#f7ecd6' />
          <stop offset='100%' stopColor='#ceb897' />
        </linearGradient>
        <radialGradient id='gs-window' cx='50%' cy='50%' r='50%'>
          <stop offset='0%' stopColor='#ffe2ad' stopOpacity='.95' />
          <stop offset='55%' stopColor='#f3bc7b' stopOpacity='.34' />
          <stop offset='100%' stopColor='#f3bc7b' stopOpacity='0' />
        </radialGradient>
        <linearGradient id='gs-water' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#f8f2de' stopOpacity='.78' />
          <stop offset='100%' stopColor='#91c5b4' stopOpacity='.55' />
        </linearGradient>
        <linearGradient id='gs-waterfall' x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor='#d3eee1' stopOpacity='.7' />
          <stop offset='56%' stopColor='#8bc6b4' stopOpacity='.32' />
          <stop offset='100%' stopColor='#79b7a5' stopOpacity='.02' />
        </linearGradient>
        <linearGradient id='gs-frame' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#c5a47a' />
          <stop offset='100%' stopColor='#e8cfaa' />
        </linearGradient>
        <radialGradient id='gs-cloud' cx='46%' cy='40%' r='66%'>
          <stop offset='0%' stopColor='#fffdf6' />
          <stop offset='70%' stopColor='#f5e7d7' />
          <stop offset='100%' stopColor='#ecd9ca' />
        </radialGradient>
        <linearGradient id='gs-leaf' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#547e6b' />
          <stop offset='100%' stopColor='#2d504b' />
        </linearGradient>
      </defs>

      <g clipPath='url(#gs-arch-clip)'>
        <rect width='760' height='940' fill='url(#gs-sky)' />
        <circle cx='380' cy='286' r='300' fill='url(#gs-sun-glow)' />

        {STARS.map((star, index) => (
          <circle
            key={index}
            className='garden-star'
            cx={star.x}
            cy={star.y}
            r={star.r}
            fill='#fff7e7'
            opacity={star.o}
            style={{ animationDelay: star.d }}
          />
        ))}

        <g className='garden-birds' fill='none' stroke='#7d8f83' strokeWidth='1.5' strokeLinecap='round' opacity='.35'>
          <path d='M 502 236 Q 508 230 514 236 Q 520 229 527 235' />
          <path d='M 536 208 Q 541 203 546 208 Q 551 202 557 207' />
          <path d='M 220 222 Q 225 217 230 222 Q 235 216 241 221' />
        </g>

        <circle cx='380' cy='286' r='142' fill='url(#gs-sun)' />
        <circle
          cx='380'
          cy='286'
          r='142'
          fill='none'
          stroke='#fff8e9'
          strokeOpacity='.38'
          strokeWidth='1.2'
          strokeDasharray='2 10'
          className='garden-sun-ring'
        />
        <ellipse
          cx='380'
          cy='286'
          rx='182'
          ry='60'
          fill='none'
          stroke='#fff5e0'
          strokeOpacity='.28'
          strokeWidth='1.2'
          strokeDasharray='1 9'
          transform='rotate(-18 380 286)'
        />

        <g className='garden-cloud garden-cloud--one' fill='url(#gs-cloud)'>
          <ellipse cx='188' cy='404' rx='126' ry='29' opacity='.46' />
          <ellipse cx='122' cy='386' rx='68' ry='20' opacity='.38' />
          <ellipse cx='252' cy='424' rx='66' ry='17' opacity='.34' />
        </g>
        <g className='garden-cloud garden-cloud--two' fill='url(#gs-cloud)'>
          <ellipse cx='566' cy='432' rx='112' ry='24' opacity='.4' />
          <ellipse cx='636' cy='416' rx='62' ry='17' opacity='.32' />
        </g>
        <g className='garden-cloud garden-cloud--three' fill='url(#gs-cloud)'>
          <ellipse cx='344' cy='342' rx='82' ry='16' opacity='.24' />
          <ellipse cx='298' cy='334' rx='47' ry='11' opacity='.2' />
        </g>
      </g>

      <path
        d={ARCH_PATH}
        fill='none'
        stroke='url(#gs-frame)'
        strokeWidth='1.6'
        opacity='.68'
      />
      <path
        d={INNER_ARCH_PATH}
        fill='none'
        stroke='#fff9ee'
        strokeOpacity='.42'
        strokeWidth='1'
      />

      <g className='garden-island-body'>
        <path
          d='M 158 652 C 210 590 290 558 372 568 C 444 532 532 544 594 596 C 486 582 294 594 158 652 Z'
          fill='url(#gs-hill)'
          opacity='.72'
        />
        <path
          d='M 92 680 C 160 722 264 750 380 750 C 500 750 604 720 678 674 C 658 746 606 812 544 856 C 494 894 436 918 374 922 C 308 918 238 892 182 846 C 136 806 106 748 92 680 Z'
          fill='url(#gs-cliff)'
        />
        <path
          d='M 242 758 C 294 786 332 838 366 914 C 320 894 262 844 210 792 Z'
          fill='#112832'
          opacity='.48'
        />
        <path
          d='M 480 758 C 460 818 430 864 394 904 C 442 884 494 842 540 796 Z'
          fill='#36585b'
          opacity='.38'
        />
        <path
          d='M 88 672 C 146 616 232 586 320 592 C 408 562 508 566 596 600 C 634 614 662 644 680 672 C 624 722 514 752 380 752 C 248 752 148 722 88 672 Z'
          fill='url(#gs-ground)'
        />
        <path
          d='M 104 676 C 168 630 238 602 322 604 C 408 576 506 578 590 610 C 628 624 654 648 668 672'
          fill='none'
          stroke='#e6f0d8'
          strokeOpacity='.42'
          strokeWidth='2.2'
        />
        <path
          d='M 178 704 C 242 676 310 694 380 686 C 448 678 522 690 588 710'
          fill='none'
          stroke='#f7e5c1'
          strokeOpacity='.14'
          strokeWidth='14'
          strokeLinecap='round'
        />

        <g fill='none' stroke='#7da391' strokeLinecap='round' opacity='.5'>
          <path d='M 270 838 C 272 862 266 882 258 902' strokeWidth='2.3' />
          <path d='M 330 888 C 327 902 323 914 316 926' strokeWidth='2.6' />
          <path d='M 416 880 C 421 900 428 916 438 930' strokeWidth='2' />
          <path d='M 496 818 C 502 842 510 862 522 884' strokeWidth='1.6' />
        </g>
        <g className='garden-crystals'>
          <circle cx='252' cy='866' r='7' fill='#f4dca8' opacity='.4' />
          <circle cx='252' cy='866' r='2.8' fill='#ffe8bb' />
          <circle cx='458' cy='884' r='6' fill='#b9e2d4' opacity='.36' />
          <circle cx='458' cy='884' r='2.2' fill='#d5f1e8' />
          <circle cx='358' cy='904' r='4.5' fill='#f4dca8' opacity='.32' />
        </g>
      </g>

      <g className='garden-stream'>
        <ellipse cx='630' cy='694' rx='46' ry='11' fill='#9bcebe' opacity='.24' />
        <path
          d='M 596 692 C 630 698 652 714 664 738 C 674 758 680 778 686 804'
          fill='none'
          stroke='url(#gs-water)'
          strokeWidth='17'
          strokeLinecap='round'
          opacity='.72'
        />
        <path
          className='garden-waterfall__shine'
          d='M 596 692 C 630 698 652 714 664 738 C 674 758 680 778 686 804'
          fill='none'
          stroke='#fff7e8'
          strokeWidth='2.3'
          strokeLinecap='round'
          strokeDasharray='2 14'
          opacity='.62'
        />
        <path
          d='M 676 770 C 692 810 706 858 720 918'
          fill='none'
          stroke='url(#gs-waterfall)'
          strokeWidth='24'
          strokeLinecap='round'
          opacity='.8'
        />
        <path
          className='garden-waterfall__shine garden-waterfall__shine--fall'
          d='M 676 770 C 692 810 706 858 720 918'
          fill='none'
          stroke='#f5fbf5'
          strokeWidth='2.8'
          strokeLinecap='round'
          strokeDasharray='3 16'
          opacity='.62'
        />
      </g>

      <g className='garden-greenhouse'>
        <circle cx='212' cy='596' r='62' fill='url(#gs-window)' opacity='.68' />
        <path
          d='M 158 656 L 158 610 L 256 610 L 256 656 Z'
          fill='url(#gs-house-wall)'
        />
        <path
          d='M 164 610 C 168 580 190 554 210 548 C 230 554 252 580 256 610 Z'
          fill='url(#gs-glass)'
          stroke='#355f56'
          strokeWidth='2.6'
          strokeLinejoin='round'
        />
        <path
          d='M 210 548 L 210 610 M 168 590 C 186 576 204 570 210 570 C 218 570 236 578 252 592 M 178 604 C 192 596 202 592 210 592 C 220 592 232 596 244 604'
          fill='none'
          stroke='#fff6e4'
          strokeOpacity='.52'
          strokeWidth='1.4'
          strokeLinecap='round'
        />
        <path
          d='M 194 656 L 194 630 C 194 618 202 612 210 612 C 218 612 226 618 226 630 L 226 656 Z'
          fill='#294942'
        />
        <circle cx='218' cy='637' r='2' fill='#e8bd83' />
        <rect x='232' y='622' width='16' height='16' rx='4' fill='#ffdc9e' opacity='.92' />
        <path
          d='M 232 630 L 248 630 M 240 622 L 240 638'
          stroke='#926e4e'
          strokeWidth='1.3'
          opacity='.55'
        />
        <path
          d='M 190 656 L 258 656'
          stroke='#a88863'
          strokeWidth='3'
          strokeLinecap='round'
          opacity='.55'
        />
        <path
          d='M 210 548 L 210 529'
          stroke='#7f765f'
          strokeWidth='1.6'
          strokeLinecap='round'
        />
        <path d='M 210 529 L 229 535 L 210 541 Z' fill='#dc917a' />
      </g>

      <g className='garden-tree'>
        <path
          d='M 534 662 C 542 612 532 574 542 528 C 548 500 558 480 566 462 L 586 468 C 574 492 566 520 566 552 C 562 588 572 626 580 662 Z'
          fill='url(#gs-trunk)'
        />
        <g fill='none' stroke='#4f3b33' strokeWidth='8' strokeLinecap='round'>
          <path d='M 557 540 C 526 520 492 500 472 474' />
          <path d='M 566 508 C 590 480 614 462 636 450' />
          <path d='M 562 568 C 592 556 618 552 646 560' />
          <path d='M 548 588 C 520 570 498 558 476 548' />
          <path d='M 570 486 C 566 454 570 430 578 408' />
        </g>
        <g className='garden-canopy'>
          <circle cx='478' cy='450' r='64' fill='url(#gs-canopy-deep)' />
          <circle cx='552' cy='408' r='82' fill='url(#gs-canopy)' />
          <circle cx='626' cy='450' r='62' fill='url(#gs-canopy-deep)' />
          <circle cx='588' cy='512' r='54' fill='url(#gs-canopy)' />
          <circle cx='502' cy='512' r='46' fill='url(#gs-canopy)' />
          <circle cx='664' cy='500' r='40' fill='url(#gs-canopy-deep)' />
          <circle cx='566' cy='368' r='42' fill='url(#gs-canopy)' />
          <g fill='#a8c8aa' opacity='.2'>
            <ellipse cx='506' cy='398' rx='34' ry='18' transform='rotate(-24 506 398)' />
            <ellipse cx='578' cy='352' rx='26' ry='13' transform='rotate(-22 578 352)' />
            <ellipse cx='626' cy='420' rx='22' ry='11' transform='rotate(-20 626 420)' />
          </g>
          <g fill='#e0ecd7' opacity='.17'>
            <circle cx='466' cy='432' r='2.2' />
            <circle cx='520' cy='452' r='1.8' />
            <circle cx='602' cy='398' r='2' />
            <circle cx='640' cy='474' r='1.6' />
            <circle cx='574' cy='530' r='1.5' />
          </g>
        </g>
        <g className='garden-tree-lanterns'>
          <GardenLantern x={510} y={574} cord={34} scale={0.86} delay='0s' />
          <GardenLantern x={600} y={556} cord={26} scale={0.95} delay='1.2s' />
          <GardenLantern x={650} y={584} cord={22} scale={0.72} delay='2s' />
        </g>
      </g>

      <g className='garden-tree-blossoms'>
        {TREE_BLOSSOMS.map((blossom, index) => (
          <GardenBlossom key={index} {...blossom} />
        ))}
      </g>

      <g className='garden-path' fill='#f4e4c6' opacity='.56'>
        <ellipse cx='260' cy='666' rx='11' ry='4' />
        <ellipse cx='286' cy='678' rx='8' ry='3.3' />
        <ellipse cx='312' cy='674' rx='10' ry='3.8' />
        <ellipse cx='336' cy='664' rx='7' ry='3' />
        <ellipse cx='230' cy='686' rx='8' ry='3' />
        <ellipse cx='206' cy='706' rx='12' ry='4' />
      </g>

      <g className='garden-pet-position' transform='translate(189 263) scale(0.95)'>
        <ellipse cx='180' cy='412' rx='86' ry='16' fill='#12332f' opacity='.22' />
        <CloudDeer mood={mood} level={level} />
      </g>

      <g className='garden-ground-flowers'>
        {GROUND_FLOWERS.map((flower, index) => (
          <GardenBlossom key={index} {...flower} />
        ))}
      </g>

      <g className='garden-grass' fill='none' stroke='#6e917c' strokeLinecap='round' opacity='.8'>
        <path d='M 112 700 C 114 686 119 678 125 670' strokeWidth='1.8' />
        <path d='M 116 700 C 121 690 127 684 136 680' strokeWidth='1.4' />
        <path d='M 582 708 C 586 694 592 686 600 678' strokeWidth='1.7' />
        <path d='M 640 696 C 642 684 648 676 654 668' strokeWidth='1.6' />
        <path d='M 388 724 C 389 712 393 704 398 698' strokeWidth='1.5' />
      </g>

      <g className='garden-mist' fill='url(#gs-cloud)'>
        <ellipse cx='194' cy='900' rx='190' ry='36' opacity='.36' />
        <ellipse cx='566' cy='886' rx='204' ry='34' opacity='.3' />
        <ellipse cx='382' cy='924' rx='230' ry='28' opacity='.5' />
      </g>

      <g className='garden-foreground' fill='url(#gs-leaf)' opacity='.88'>
        <path d='M -12 942 C 18 832 94 760 182 762 C 158 828 114 894 78 942 Z' />
        <path d='M 772 942 C 742 832 666 760 578 762 C 602 828 646 894 682 942 Z' />
      </g>

      <g className='garden-fireflies'>
        {FIREFLIES.map((firefly, index) => (
          <g key={index}>
            <circle cx={firefly.x} cy={firefly.y} r={firefly.r * 4.5} fill={firefly.color} opacity='.1' />
            <circle
              className='garden-firefly'
              cx={firefly.x}
              cy={firefly.y}
              r={firefly.r}
              fill={firefly.color}
              style={{ animationDelay: firefly.d, animationDuration: firefly.dur }}
            />
          </g>
        ))}
        {GROWTH_FIREFLIES.slice(0, extraFireflies).map((firefly, index) => (
          <g key={`growth-${index}`}>
            <circle cx={firefly.x} cy={firefly.y} r={firefly.r * 4.5} fill={firefly.color} opacity='.1' />
            <circle
              className='garden-firefly'
              cx={firefly.x}
              cy={firefly.y}
              r={firefly.r}
              fill={firefly.color}
              style={{ animationDelay: firefly.d, animationDuration: firefly.dur }}
            />
          </g>
        ))}
      </g>

      <g className='garden-petals' fill='#eaa995' opacity='.6'>
        <path className='garden-petal garden-petal--one' d='M 232 366 C 238 360 245 361 249 366 C 242 371 237 371 232 366 Z' />
        <path className='garden-petal garden-petal--two' d='M 496 340 C 502 334 509 335 512 340 C 506 345 500 345 496 340 Z' />
        <path className='garden-petal garden-petal--three' d='M 286 486 C 292 480 299 481 302 486 C 296 491 290 491 286 486 Z' />
        <path className='garden-petal garden-petal--four' d='M 430 604 C 435 599 441 600 444 604 C 439 608 434 608 430 604 Z' />
      </g>

    </svg>
  )
}
