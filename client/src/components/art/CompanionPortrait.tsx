import { useId } from 'react'
import type { MoodId } from '@/types'
import { CloudDeer } from './CloudDeer'

type PortraitTheme = 'day' | 'dusk'

interface CompanionPortraitProps {
  mood: MoodId
  level: number
  theme?: PortraitTheme
  className?: string
}

const STARS = [
  { x: 76, y: 96, r: 1.3, o: 0.65 },
  { x: 282, y: 122, r: 1.6, o: 0.55 },
  { x: 108, y: 165, r: 1, o: 0.45 },
  { x: 298, y: 214, r: 1.1, o: 0.5 },
  { x: 68, y: 232, r: 0.9, o: 0.35 },
  { x: 255, y: 78, r: 0.9, o: 0.55 },
]

const BASE_FLOWERS = [
  { x: 61, y: 412, r: 4.2, color: '#e9a58d' },
  { x: 90, y: 428, r: 3.1, color: '#f0cf9d' },
  { x: 118, y: 420, r: 2.6, color: '#d7b5d1' },
  { x: 264, y: 425, r: 3.4, color: '#f0cf9d' },
  { x: 288, y: 410, r: 4.1, color: '#e9a58d' },
  { x: 314, y: 431, r: 2.7, color: '#d7b5d1' },
]

export function CompanionPortrait({
  mood,
  level,
  theme = 'day',
  className,
}: CompanionPortraitProps) {
  const rawId = useId()
  const uid = `portrait-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const isDusk = theme === 'dusk'
  const archPath =
    'M 22 446 L 22 206 C 22 104 94 24 180 24 C 266 24 338 104 338 206 L 338 446 Z'

  return (
    <svg
      className={`companion-portrait ${className ?? ''}`}
      viewBox='0 0 360 460'
      role='img'
      aria-labelledby={`${uid}-title`}
    >
      <title id={`${uid}-title`}>
        在晨雾花园里，云鹿棉花糖正站在拱门下等你。
      </title>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <path d={archPath} />
        </clipPath>
        <linearGradient id={`${uid}-sky`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor={isDusk ? '#133733' : '#fdf5e8'} />
          <stop offset='46%' stopColor={isDusk ? '#264f48' : '#f7ddc7'} />
          <stop offset='100%' stopColor={isDusk ? '#447067' : '#e6dfd3'} />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx='50%' cy='46%' r='52%'>
          <stop offset='0%' stopColor={isDusk ? '#fae3b6' : '#fff6df'} />
          <stop offset='58%' stopColor={isDusk ? '#e5b67f' : '#f4d4a6'} />
          <stop offset='100%' stopColor={isDusk ? '#bf805f' : '#e9b98f'} />
        </radialGradient>
        <radialGradient id={`${uid}-glow`} cx='50%' cy='50%' r='50%'>
          <stop offset='0%' stopColor='#f7d6a4' stopOpacity={isDusk ? '0.38' : '0.3'} />
          <stop offset='100%' stopColor='#f7d6a4' stopOpacity='0' />
        </radialGradient>
        <linearGradient id={`${uid}-island`} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0%' stopColor={isDusk ? '#5b8873' : '#9bb69a'} />
          <stop offset='100%' stopColor={isDusk ? '#264d46' : '#6e917d'} />
        </linearGradient>
        <linearGradient id={`${uid}-frame`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor={isDusk ? '#e8cca1' : '#be9b70'} />
          <stop offset='100%' stopColor={isDusk ? '#a67f5e' : '#e5c9a4'} />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${uid}-clip)`}>
        <rect width='360' height='460' fill={`url(#${uid}-sky)`} />

        <circle
          cx='180'
          cy='165'
          r='132'
          fill={`url(#${uid}-glow)`}
          className='portrait-glow'
        />
        <circle cx='180' cy='165' r='86' fill={`url(#${uid}-sun)`} />
        <circle
          cx='180'
          cy='165'
          r='100'
          fill='none'
          stroke={isDusk ? '#f5dfb8' : '#fff7e5'}
          strokeOpacity='.35'
          strokeWidth='1'
          strokeDasharray='1 8'
        />
        <ellipse
          cx='180'
          cy='165'
          rx='86'
          ry='28'
          fill='none'
          stroke={isDusk ? '#f1d6ac' : '#fff3df'}
          strokeOpacity='.22'
          strokeWidth='1'
          transform='rotate(-18 180 165)'
        />

        {isDusk
          ? STARS.map((star, index) => (
              <circle
                key={index}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill='#f7e7c7'
                opacity={star.o}
                className='portrait-star'
                style={{ animationDelay: `${index * 0.8}s` }}
              />
            ))
          : null}

        <g className='portrait-clouds' fill={isDusk ? '#9bb8ab' : '#fff9ef'}>
          <ellipse cx='58' cy='310' rx='92' ry='23' opacity={isDusk ? '.13' : '.34'} />
          <ellipse cx='307' cy='306' rx='96' ry='21' opacity={isDusk ? '.1' : '.28'} />
          <ellipse cx='174' cy='338' rx='128' ry='24' opacity={isDusk ? '.12' : '.3'} />
          <ellipse cx='58' cy='378' rx='112' ry='25' opacity={isDusk ? '.18' : '.46'} />
          <ellipse cx='306' cy='382' rx='118' ry='27' opacity={isDusk ? '.15' : '.42'} />
        </g>

        <path
          d='M -14 448 C 42 404 126 394 180 398 C 242 392 318 404 374 448 L 374 470 L -14 470 Z'
          fill={`url(#${uid}-island)`}
        />
        <path
          d='M 10 440 C 78 412 142 408 180 410 C 239 408 294 416 350 440'
          fill='none'
          stroke={isDusk ? '#9dc0a8' : '#d8e6d1'}
          strokeOpacity='.34'
          strokeWidth='2.2'
        />

        <g
          className='portrait-branch portrait-branch--left'
          fill={isDusk ? '#427063' : '#769786'}
          opacity={isDusk ? '.8' : '.9'}
        >
          <path d='M -6 104 C 24 116 34 138 38 164 C 22 156 8 142 -6 128 Z' />
          <path d='M -6 172 C 18 178 32 194 39 216 C 22 209 6 195 -6 184 Z' opacity='.8' />
          <path d='M 36 148 C 56 140 74 143 88 154 C 70 164 52 166 38 160 Z' opacity='.75' />
          <circle cx='40' cy='158' r='4.6' fill={isDusk ? '#e5bd8a' : '#f0c9a0'} />
        </g>
        <g
          className='portrait-branch portrait-branch--right'
          fill={isDusk ? '#427063' : '#769786'}
          opacity={isDusk ? '.8' : '.9'}
        >
          <path d='M 366 144 C 338 152 326 172 321 198 C 338 190 353 176 366 164 Z' />
          <path d='M 366 236 C 344 241 330 254 322 274 C 339 268 355 256 366 245 Z' opacity='.78' />
          <path d='M 320 184 C 300 177 282 180 267 191 C 285 200 304 202 318 196 Z' opacity='.7' />
          <circle cx='318' cy='196' r='4.3' fill={isDusk ? '#e5bd8a' : '#f0c9a0'} />
        </g>

        <CloudDeer mood={mood} level={level} />

        <g className='portrait-foreground'>
          <path
            d='M 0 460 C 22 430 52 416 82 418 C 86 432 66 448 56 460 Z'
            fill={isDusk ? '#122f2e' : '#5f8375'}
            opacity='.92'
          />
          <path
            d='M 360 460 C 338 430 309 417 278 419 C 275 433 293 447 304 460 Z'
            fill={isDusk ? '#122f2e' : '#5f8375'}
            opacity='.9'
          />
          {BASE_FLOWERS.map((flower, index) => (
            <g
              key={index}
              className='portrait-flower'
              style={{ animationDelay: `${index * 0.4}s` }}
            >
              <path
                d={`M ${flower.x} ${flower.y + 9} C ${flower.x - 1} ${flower.y + 4} ${flower.x - 1} ${
                  flower.y + 1
                } ${flower.x + 1} ${flower.y - 2}`}
                fill='none'
                stroke={isDusk ? '#769b86' : '#6b917c'}
                strokeWidth='1.3'
                strokeLinecap='round'
              />
              <circle cx={flower.x + 1} cy={flower.y - 3} r={flower.r + 4} fill={flower.color} opacity='.14' />
              <circle cx={flower.x + 1} cy={flower.y - 3} r={flower.r} fill={flower.color} opacity='.9' />
            </g>
          ))}
        </g>

        <g className='portrait-petals' fill={isDusk ? '#efc28d' : '#e8a78e'} opacity={isDusk ? '.7' : '.65'}>
          <path
            className='portrait-petal portrait-petal--one'
            d='M 94 268 C 101 262 108 263 111 268 C 105 272 99 272 94 268 Z'
          />
          <path
            className='portrait-petal portrait-petal--two'
            d='M 258 234 C 264 229 271 230 273 235 C 267 239 262 239 258 234 Z'
          />
          <path
            className='portrait-petal portrait-petal--three'
            d='M 236 356 C 241 350 248 351 252 356 C 246 360 241 360 236 356 Z'
          />
        </g>
      </g>

      <path
        d={archPath}
        fill='none'
        stroke={`url(#${uid}-frame)`}
        strokeWidth='1.5'
        opacity={isDusk ? '.55' : '.62'}
      />
      <path
        d='M 31 437 L 31 206 C 31 111 98 34 180 34 C 262 34 329 111 329 206 L 329 437'
        fill='none'
        stroke={isDusk ? '#f4e4c9' : '#fff8ec'}
        strokeOpacity='.26'
        strokeWidth='1'
      />
      <g transform='translate(180 22)' fill={isDusk ? '#e7c596' : '#c2a176'} opacity='.8'>
        <path d='M 0 -6 C 1.4 -2.2 2.4 -1.2 6.2 0 C 2.4 1.2 1.4 2.2 0 6 C -1.4 2.2 -2.4 1.2 -6.2 0 C -2.4 -1.2 -1.4 -2.2 0 -6 Z' />
      </g>
    </svg>
  )
}
