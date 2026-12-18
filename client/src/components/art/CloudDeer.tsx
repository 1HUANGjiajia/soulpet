import { useId } from 'react'
import type { MoodId } from '@/types'

const MOOD_KEY: Record<MoodId, string> = {
  开心: 'happy',
  平静: 'calm',
  疲惫: 'tired',
  低落: 'low',
  烦躁: 'restless',
}

const LEFT_BLOOMS = [
  { x: 139, y: 64, size: 1.08 },
  { x: 118, y: 70, size: 0.86 },
  { x: 170, y: 56, size: 0.92 },
  { x: 104, y: 89, size: 0.78 },
  { x: 123, y: 106, size: 0.7 },
]

const AURA_OPACITY = [0.34, 0.42, 0.52, 0.64, 0.76]

interface CloudDeerProps {
  mood: MoodId
  level: number
  className?: string
}

function faceClass(key: string, active: string) {
  return `deer-face deer-face--${key}${key === active ? ' is-active' : ''}`
}

function AntlerSide({
  uid,
  bloomCount,
}: {
  uid: string
  bloomCount: number
}) {
  return (
    <>
      <g
        fill='none'
        stroke={`url(#${uid}-antler)`}
        strokeWidth='5.6'
        strokeLinecap='round'
        strokeLinejoin='round'
      >
        <path d='M164 148 C154 122 146 98 139 66' />
        <path d='M150 111 C136 105 123 89 118 72' />
        <path d='M146 92 C158 84 166 73 170 58' />
        <path d='M139 126 C123 121 112 109 104 91' />
      </g>
      <g
        fill='none'
        stroke='#F5DEBD'
        strokeWidth='1.2'
        strokeLinecap='round'
        opacity='.45'
      >
        <path d='M163 145 C153 121 145 97 138 67' />
        <path d='M149 109 C135 103 123 88 118 74' />
      </g>
      {LEFT_BLOOMS.slice(0, bloomCount).map((bloom, index) => (
        <g
          key={index}
          className='deer-bloom'
          transform={`translate(${bloom.x} ${bloom.y}) scale(${bloom.size})`}
          style={{ animationDelay: `${index * 0.42}s` }}
        >
          <circle r='9' fill='#F5D396' opacity='.18' />
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={angle}
              cx='0'
              cy='-4.2'
              rx='2.5'
              ry='4.4'
              fill='#F8E1BE'
              transform={`rotate(${angle})`}
            />
          ))}
          <circle r='1.8' fill='#D99B72' />
        </g>
      ))}
    </>
  )
}

export function CloudDeer({ mood, level, className }: CloudDeerProps) {
  const rawId = useId()
  const uid = `deer-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const moodKey = MOOD_KEY[mood]
  const safeLevel = Math.min(Math.max(level, 1), 5)
  const bloomCount = Math.min(Math.max(level, 1), LEFT_BLOOMS.length)
  const auraOpacity = AURA_OPACITY[safeLevel - 1] ?? AURA_OPACITY[0]

  return (
    <g
      className={`cloud-deer ${className ?? ''}`}
      data-mood={moodKey}
      aria-hidden='true'
    >
      <defs>
        <radialGradient id={`${uid}-body`} cx='36%' cy='26%' r='86%'>
          <stop offset='0%' stopColor='#fffdf6' />
          <stop offset='55%' stopColor='#f9eedc' />
          <stop offset='100%' stopColor='#e7d2b3' />
        </radialGradient>
        <linearGradient id={`${uid}-antler`} x1='0' y1='1' x2='0' y2='0'>
          <stop offset='0%' stopColor='#b48963' />
          <stop offset='100%' stopColor='#dcb285' />
        </linearGradient>
        <radialGradient id={`${uid}-aura`} cx='50%' cy='44%' r='54%'>
          <stop offset='0%' stopColor='#ffe5b9' stopOpacity='.55' />
          <stop offset='48%' stopColor='#f3bb8f' stopOpacity='.22' />
          <stop offset='80%' stopColor='#b8d8c4' stopOpacity='.1' />
          <stop offset='100%' stopColor='#b8d8c4' stopOpacity='0' />
        </radialGradient>
        <linearGradient id={`${uid}-scarf`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#e7a38b' />
          <stop offset='100%' stopColor='#d2836c' />
        </linearGradient>
        <linearGradient id={`${uid}-satchel`} x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stopColor='#5e8775' />
          <stop offset='100%' stopColor='#31594e' />
        </linearGradient>
      </defs>

      <ellipse
        className='deer-aura'
        cx='180'
        cy='218'
        rx='156'
        ry='172'
        fill={`url(#${uid}-aura)`}
        opacity={auraOpacity}
      />

      <g className='deer-breathe'>
        <g className='deer-tail'>
          <circle cx='254' cy='296' r='23' fill={`url(#${uid}-body)`} />
          <circle cx='272' cy='316' r='17' fill={`url(#${uid}-body)`} />
          <circle cx='242' cy='320' r='15' fill={`url(#${uid}-body)`} />
          <circle cx='264' cy='292' r='9' fill='#fffaf0' opacity='.55' />
        </g>

        <g fill='#e5d0b1'>
          <path d='M110 326 C106 350 108 376 112 396 L127 396 C129 376 129 350 131 330 Z' />
          <path d='M230 326 C232 350 232 376 233 396 L248 396 C252 376 253 350 250 330 Z' />
        </g>

        <ellipse cx='180' cy='307' rx='78' ry='53' fill={`url(#${uid}-body)`} />
        <ellipse cx='180' cy='331' rx='55' ry='24' fill='#d8bd99' opacity='.22' />
        <ellipse cx='164' cy='282' rx='38' ry='18' fill='#fffaf0' opacity='.56' />

        <g fill={`url(#${uid}-body)`}>
          <path d='M157 336 C152 356 153 380 157 402 L171 402 C172 380 173 356 176 336 Z' />
          <path d='M186 336 C189 356 190 380 190 402 L204 402 C208 380 209 356 204 336 Z' />
        </g>
        <g fill='#7e6554'>
          <rect x='155' y='397' width='18' height='10' rx='5' />
          <rect x='188' y='397' width='18' height='10' rx='5' />
          <rect x='110' y='392' width='18' height='10' rx='5' />
          <rect x='230' y='392' width='19' height='10' rx='5' />
        </g>

        <path
          d='M148 283 C145 251 151 219 165 198 L197 198 C211 219 216 252 214 283 Z'
          fill={`url(#${uid}-body)`}
        />
        <path
          d='M170 221 C166 244 166 264 170 283 C181 290 195 286 202 277 C204 254 200 232 194 213 Z'
          fill='#fffaf0'
          opacity='.45'
        />
        <ellipse cx='180' cy='285' rx='34' ry='11' fill='#d8bd99' opacity='.23' />

        <path
          d='M150 263 C169 280 196 298 223 320'
          fill='none'
          stroke='#31594e'
          strokeWidth='6.5'
          strokeLinecap='round'
          opacity='.95'
        />

        <g className='deer-scarf'>
          <path
            d='M149 241 C167 251 195 251 212 241 C208 254 198 262 181 263 C163 262 153 253 149 241 Z'
            fill={`url(#${uid}-scarf)`}
          />
          <path
            d='M157 252 C137 264 116 271 97 264 C116 279 144 278 165 262 Z'
            fill='#e2a18b'
            opacity='.94'
          />
          <path
            d='M162 255 C142 263 126 269 112 270 C130 275 149 270 164 261 Z'
            fill='#efb6a0'
            opacity='.55'
          />
          <circle cx='180' cy='252' r='4.3' fill='#e2b273' />
          <circle cx='181.3' cy='250.8' r='1.25' fill='#fff5df' opacity='.8' />
        </g>

        <g>
          <g className='deer-ear deer-ear--left'>
            <path
              d='M151 157 C134 151 113 137 101 117 C124 115 146 128 158 144 Z'
              fill={`url(#${uid}-body)`}
            />
            <path
              d='M146 152 C132 146 117 135 108 122 C126 124 141 135 152 147 Z'
              fill='#e7ad9d'
              opacity='.76'
            />
            <path
              d='M148 151 C137 145 123 134 113 122'
              fill='none'
              stroke='#fffaf0'
              strokeWidth='1.3'
              strokeLinecap='round'
              opacity='.55'
            />
          </g>
        </g>
        <g transform='translate(360 0) scale(-1 1)'>
          <g className='deer-ear deer-ear--right'>
            <path
              d='M151 157 C134 151 113 137 101 117 C124 115 146 128 158 144 Z'
              fill={`url(#${uid}-body)`}
            />
            <path
              d='M146 152 C132 146 117 135 108 122 C126 124 141 135 152 147 Z'
              fill='#e7ad9d'
              opacity='.76'
            />
            <path
              d='M148 151 C137 145 123 134 113 122'
              fill='none'
              stroke='#fffaf0'
              strokeWidth='1.3'
              strokeLinecap='round'
              opacity='.55'
            />
          </g>
        </g>

        <g className='deer-antlers'>
          <AntlerSide uid={uid} bloomCount={bloomCount} />
          <g transform='translate(360 0) scale(-1 1)'>
            <AntlerSide uid={uid} bloomCount={bloomCount} />
          </g>
        </g>

        <ellipse cx='180' cy='183' rx='48' ry='43' fill={`url(#${uid}-body)`} />
        <ellipse cx='180' cy='204' rx='25' ry='18' fill='#fcf5e9' opacity='.95' />
        <ellipse cx='180' cy='215' rx='30' ry='9' fill='#d8bd99' opacity='.27' />
        <ellipse cx='164' cy='164' rx='22' ry='12' fill='#fffaf0' opacity='.5' />

        <path
          d='M104 323 C107 309 122 304 134 312 C139 300 155 300 160 313 C162 326 151 336 136 335 C120 337 107 334 104 323 Z'
          fill={`url(#${uid}-body)`}
          opacity='.97'
        />
        <g transform='translate(225 313) rotate(7)'>
          <rect x='-17' y='-13' width='33' height='31' rx='9' fill={`url(#${uid}-satchel)`} />
          <path
            d='M-17 -5 C-8 -14 8 -14 17 -5 L17 1 L-17 1 Z'
            fill='#7da08c'
            opacity='.55'
          />
          <path
            d='M-17 0 C-8 8 8 8 17 0'
            fill='none'
            stroke='#d8b37c'
            strokeWidth='1.6'
            opacity='.55'
          />
          <path
            d='M0 -7 C.4 -2.5 1.9 -1 6 0 C1.9 1 .4 2.5 0 7 C-.4 2.5 -1.9 1 -6 0 C-1.9 -1 -.4 -2.5 0 -7 Z'
            fill='#f3d7a8'
            transform='translate(0 8) scale(.72)'
          />
        </g>

        <g transform='translate(180 150)'>
          <path
            d='M0 -7 C1.5 -2.6 2.6 -1.5 7 0 C2.6 1.5 1.5 2.6 0 7 C-1.5 2.6 -2.6 1.5 -7 0 C-2.6 -1.5 -1.5 -2.6 0 -7 Z'
            fill='#d6a66d'
          />
          <circle r='1.8' fill='#fff4de' />
        </g>
        <ellipse cx='143' cy='197' rx='10' ry='5.7' fill='#e7a58f' opacity='.42' />
        <ellipse cx='217' cy='197' rx='10' ry='5.7' fill='#e7a58f' opacity='.42' />
        <path
          d='M173 194 C177 191 183 191 187 194 C188 199 184 203 180 203 C176 203 172 199 173 194 Z'
          fill='#6f584b'
        />
        <ellipse cx='178' cy='194' rx='2.1' ry='1.2' fill='#fff5e7' opacity='.35' />

        <g className={faceClass('calm', moodKey)}>
          <circle cx='158' cy='178' r='4.1' fill='#493a32' />
          <circle cx='202' cy='178' r='4.1' fill='#493a32' />
          <circle cx='156.8' cy='176.8' r='1.15' fill='#fffaf1' opacity='.85' />
          <circle cx='200.8' cy='176.8' r='1.15' fill='#fffaf1' opacity='.85' />
          <path
            d='M174 208 C177 212 183 212 186 208'
            fill='none'
            stroke='#654b40'
            strokeWidth='2.1'
            strokeLinecap='round'
          />
        </g>

        <g className={faceClass('happy', moodKey)}>
          <path
            d='M151 180 C156 172 164 172 169 180'
            fill='none'
            stroke='#493a32'
            strokeWidth='2.8'
            strokeLinecap='round'
          />
          <path
            d='M191 180 C196 172 204 172 209 180'
            fill='none'
            stroke='#493a32'
            strokeWidth='2.8'
            strokeLinecap='round'
          />
          <path
            d='M172 207 C176 215 184 215 188 207'
            fill='none'
            stroke='#654b40'
            strokeWidth='2.2'
            strokeLinecap='round'
          />
        </g>

        <g className={faceClass('tired', moodKey)}>
          <path
            d='M150 180 C155 185 163 185 168 180'
            fill='none'
            stroke='#493a32'
            strokeWidth='2.5'
            strokeLinecap='round'
          />
          <path
            d='M192 180 C197 185 205 185 210 180'
            fill='none'
            stroke='#493a32'
            strokeWidth='2.5'
            strokeLinecap='round'
          />
          <path
            d='M151 170 C157 172 163 172 168 170'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.6'
            strokeLinecap='round'
            opacity='.45'
          />
          <path
            d='M192 170 C197 172 203 172 209 170'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.6'
            strokeLinecap='round'
            opacity='.45'
          />
          <path
            d='M175 208 C178 210 182 210 185 208'
            fill='none'
            stroke='#654b40'
            strokeWidth='2.1'
            strokeLinecap='round'
          />
        </g>

        <g className={faceClass('low', moodKey)}>
          <circle cx='158' cy='180' r='3.8' fill='#493a32' />
          <circle cx='202' cy='180' r='3.8' fill='#493a32' />
          <path
            d='M150 168 C156 167 162 170 167 173'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.7'
            strokeLinecap='round'
            opacity='.72'
          />
          <path
            d='M210 168 C204 167 198 170 193 173'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.7'
            strokeLinecap='round'
            opacity='.72'
          />
          <path
            d='M174 210 C177 206 183 206 186 210'
            fill='none'
            stroke='#654b40'
            strokeWidth='2.1'
            strokeLinecap='round'
          />
          <path
            d='M151 188 C148 194 150 199 153 201 C156 197 155 192 151 188 Z'
            fill='#b8dbe4'
            opacity='.8'
          />
        </g>

        <g className={faceClass('restless', moodKey)}>
          <circle cx='158' cy='179' r='4.1' fill='#493a32' />
          <circle cx='202' cy='179' r='4.1' fill='#493a32' />
          <path
            d='M150 169 C156 166 162 168 167 174'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.9'
            strokeLinecap='round'
            opacity='.8'
          />
          <path
            d='M210 169 C204 166 198 168 193 174'
            fill='none'
            stroke='#493a32'
            strokeWidth='1.9'
            strokeLinecap='round'
            opacity='.8'
          />
          <path
            d='M172 208 C175 204 178 212 181 208 C184 204 187 212 190 208'
            fill='none'
            stroke='#654b40'
            strokeWidth='2'
            strokeLinecap='round'
          />
        </g>
      </g>

      <g className='deer-motes' opacity={0.25 + auraOpacity * 0.55}>
        <circle cx='98' cy='143' r='2.2' fill='#f5d59f' />
        <circle cx='263' cy='112' r='1.5' fill='#f5d59f' />
        <circle cx='76' cy='247' r='1.3' fill='#e8b99d' />
        <circle cx='290' cy='266' r='2' fill='#e8b99d' />
      </g>
    </g>
  )
}
