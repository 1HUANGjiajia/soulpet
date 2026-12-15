import type { MoodId } from '../../types'

const FACE_KEY: Record<MoodId, string> = {
  开心: 'happy',
  平静: 'calm',
  疲惫: 'tired',
  低落: 'low',
  烦躁: 'restless',
}

const GROWTH_STARS = [
  { x: -84, y: -150, size: 0.85, opacity: 0.65, delay: '0.2s' },
  { x: 88, y: -166, size: 0.62, opacity: 0.55, delay: '1.4s' },
  { x: 100, y: -78, size: 0.48, opacity: 0.45, delay: '2.1s' },
  { x: -102, y: -84, size: 0.55, opacity: 0.5, delay: '0.9s' },
]

const EYE_STROKE = '#3f322c'
const MOUTH_STROKE = '#5d4137'

interface SpiritPetProps {
  mood: MoodId
  level: number
}

function faceClass(key: string, activeKey: string): string {
  return `pet-face pet-face--${key}${key === activeKey ? ' is-visible' : ''}`
}

function GrowStar({
  x,
  y,
  size,
  opacity,
  delay,
}: {
  x: number
  y: number
  size: number
  opacity: number
  delay: string
}) {
  return (
    <path
      className="pet-growth-star"
      transform={`translate(${x} ${y}) scale(${size})`}
      style={{ animationDelay: delay }}
      d="M0 -8 C.55 -2.4 2.4 -.55 8 0 C2.4 .55 .55 2.4 0 8 C-.55 2.4 -2.4 .55 -8 0 C-2.4 -.55 -.55 -2.4 0 -8Z"
      fill="#f3d39d"
      opacity={opacity}
    />
  )
}

export function SpiritPet({ mood, level }: SpiritPetProps) {
  const moodKey = FACE_KEY[mood]
  const auraLevel = Math.min(Math.max(level, 1), 5)
  const auraOpacity = [0.42, 0.52, 0.64, 0.76, 0.9][auraLevel - 1] ?? 0.42
  const starCount = Math.min(Math.max(level - 1, 0), GROWTH_STARS.length)

  return (
    <g
      className="spirit-pet"
      data-mood={moodKey}
      transform="translate(300 472) scale(1.03)"
      aria-hidden="true"
    >
      <ellipse className="pet-shadow" cx="8" cy="5" rx="86" ry="14" fill="rgba(2,15,18,.5)" />
      <circle
        className="pet-aura"
        cx="0"
        cy="-78"
        r="128"
        fill="url(#sp-pet-aura)"
        opacity={auraOpacity}
      />

      <g className="pet-breathe">
        <g className="pet-tail">
          <ellipse cx="48" cy="-42" rx="23" ry="20" fill="url(#sp-pet-body)" />
          <circle cx="63" cy="-51" r="11" fill="url(#sp-pet-body)" />
          <circle cx="50" cy="-27" r="10" fill="url(#sp-pet-body)" />
        </g>

        <g transform="rotate(-17 -36 -110)">
          <g className="pet-ear pet-ear--left">
            <ellipse cx="-40" cy="-160" rx="18" ry="54" fill="url(#sp-pet-body)" />
            <ellipse cx="-40" cy="-164" rx="8.2" ry="35" fill="url(#sp-ear-inner)" />
            <ellipse cx="-43" cy="-186" rx="3.8" ry="8.5" fill="#fff" opacity=".34" />
          </g>
        </g>
        <g transform="rotate(17 36 -110)">
          <g className="pet-ear pet-ear--right">
            <ellipse cx="40" cy="-160" rx="18" ry="54" fill="url(#sp-pet-body)" />
            <ellipse cx="40" cy="-164" rx="8.2" ry="35" fill="url(#sp-ear-inner)" />
            <ellipse cx="43" cy="-186" rx="3.8" ry="8.5" fill="#fff" opacity=".34" />
          </g>
        </g>

        <ellipse cx="0" cy="-42" rx="49" ry="44" fill="url(#sp-pet-body)" />
        <ellipse cx="0" cy="-31" rx="27" ry="26" fill="#fff8ea" opacity=".3" />
        <ellipse
          cx="-43"
          cy="-48"
          rx="11"
          ry="21"
          fill="url(#sp-pet-body)"
          transform="rotate(20 -43 -48)"
        />
        <ellipse
          cx="43"
          cy="-48"
          rx="11"
          ry="21"
          fill="url(#sp-pet-body)"
          transform="rotate(-20 43 -48)"
        />
        <ellipse cx="-22" cy="3" rx="18" ry="9" fill="#f8ead2" />
        <ellipse cx="22" cy="3" rx="18" ry="9" fill="#f8ead2" />

        <ellipse cx="0" cy="-103" rx="56" ry="48" fill="url(#sp-pet-body)" />
        <ellipse
          cx="-25"
          cy="-131"
          rx="21"
          ry="12"
          fill="#fff"
          opacity=".22"
          transform="rotate(-22 -25 -131)"
        />
        <ellipse cx="0" cy="-70" rx="39" ry="13" fill="#d4b18a" opacity=".22" />

        <path
          d="M5 -133 C-2 -139 -13 -133 -9 -122 C-5 -113 9 -114 12 -125 C7 -120 0 -121 -2 -127 C-2 -131 1 -133 5 -133Z"
          fill="#d9a45e"
        />
        <circle cx="17" cy="-126" r="1.7" fill="#eec385" />

        <ellipse cx="-36" cy="-86" rx="12" ry="6.5" fill="#eda88f" opacity=".5" />
        <ellipse cx="36" cy="-86" rx="12" ry="6.5" fill="#eda88f" opacity=".5" />
        <ellipse cx="0" cy="-93" rx="3.2" ry="2.2" fill="#c68d78" />

        <g className={faceClass('happy', moodKey)}>
          <path
            d="M-28 -104 Q -20 -113 -12 -104"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M12 -104 Q 20 -113 28 -104"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M-9 -88 Q 0 -77 9 -88"
            fill="none"
            stroke={MOUTH_STROKE}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        <g className={faceClass('calm', moodKey)}>
          <circle cx="-19" cy="-104" r="4.4" fill={EYE_STROKE} />
          <circle cx="19" cy="-104" r="4.4" fill={EYE_STROKE} />
          <circle cx="-20.4" cy="-105.4" r="1.3" fill="#fff" opacity=".8" />
          <circle cx="17.6" cy="-105.4" r="1.3" fill="#fff" opacity=".8" />
          <path
            d="M-6 -88 Q 0 -82 6 -88"
            fill="none"
            stroke={MOUTH_STROKE}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        <g className={faceClass('tired', moodKey)}>
          <path
            d="M-27 -104 Q -20 -98 -13 -104"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M13 -104 Q 20 -98 27 -104"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M-27 -115 Q -20 -112 -14 -115"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".45"
          />
          <path
            d="M14 -115 Q 20 -112 27 -115"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity=".45"
          />
          <path
            d="M-5 -88 Q 0 -85 5 -88"
            fill="none"
            stroke={MOUTH_STROKE}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        <g className={faceClass('low', moodKey)}>
          <circle cx="-19" cy="-102" r="4" fill={EYE_STROKE} />
          <circle cx="19" cy="-102" r="4" fill={EYE_STROKE} />
          <circle cx="-20.2" cy="-103.3" r="1.2" fill="#fff" opacity=".8" />
          <circle cx="17.8" cy="-103.3" r="1.2" fill="#fff" opacity=".8" />
          <path
            d="M-28 -115 L -14 -110"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity=".78"
          />
          <path
            d="M28 -115 L 14 -110"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity=".78"
          />
          <path
            d="M-7 -85 Q 0 -91 7 -85"
            fill="none"
            stroke={MOUTH_STROKE}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path d="M-15 -94 q -3 5 0 7 q 3 -2 0 -7Z" fill="#b9dbe4" opacity=".8" />
        </g>

        <g className={faceClass('restless', moodKey)}>
          <circle cx="-19" cy="-103" r="4.4" fill={EYE_STROKE} />
          <circle cx="19" cy="-103" r="4.4" fill={EYE_STROKE} />
          <circle cx="-20.4" cy="-104.4" r="1.3" fill="#fff" opacity=".8" />
          <circle cx="17.6" cy="-104.4" r="1.3" fill="#fff" opacity=".8" />
          <path
            d="M-28 -114 L -15 -108"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity=".85"
          />
          <path
            d="M28 -114 L 15 -108"
            fill="none"
            stroke={EYE_STROKE}
            strokeWidth="1.9"
            strokeLinecap="round"
            opacity=".85"
          />
          <path
            d="M-12 -87 q 4 -4 8 0 t 8 0 t 8 0"
            fill="none"
            stroke={MOUTH_STROKE}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>

        <path
          d="M-24 -57 C-4 -48 14 -40 34 -31"
          fill="none"
          stroke="#244d49"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <g className="pet-satchel" transform="translate(37 -31) rotate(6)">
          <rect x="-16" y="-13" width="32" height="29" rx="8" fill="#bd745a" />
          <path d="M-16 -7 C-7 -15 7 -15 16 -7 L16 -1 L-16 -1Z" fill="#d68d70" />
          <path
            d="M0 -9 C.35 -3.4 1.9 -1.85 6 0 C1.9 1.85 .35 3.4 0 9 C-.35 3.4 -1.9 1.85 -6 0 C-1.9 -1.85 -.35 -3.4 0 -9Z"
            fill="#f3d6a5"
            transform="translate(0 7) scale(.8)"
          />
          <path
            d="M-16 -1 C-8 6 8 6 16 -1"
            fill="none"
            stroke="#f0b58d"
            strokeWidth="1.7"
            opacity=".55"
          />
        </g>
      </g>

      {GROWTH_STARS.slice(0, starCount).map((star, index) => (
        <GrowStar key={index} {...star} />
      ))}
    </g>
  )
}

