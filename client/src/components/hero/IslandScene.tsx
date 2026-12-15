import type { MoodId } from '../../types'
import {
  PET_DEFAULT_MOOD,
  PET_NO_MOOD_CAPTION,
  getMoodDefinition,
} from '../../lib/moods'
import { SparkleIcon } from '../ui/Icons'
import { SpiritPet } from './SpiritPet'
import './island-scene.css'

interface IslandSceneProps {
  mood: MoodId | null
  level: number
}

const SCENE_STARS = [
  { x: 62, y: 64, r: 1.2, opacity: 0.7, delay: '0s' },
  { x: 116, y: 118, r: 0.9, opacity: 0.55, delay: '1.2s' },
  { x: 180, y: 72, r: 1.5, opacity: 0.8, delay: '2.1s' },
  { x: 250, y: 160, r: 0.8, opacity: 0.5, delay: '0.6s' },
  { x: 320, y: 86, r: 1.1, opacity: 0.65, delay: '2.7s' },
  { x: 372, y: 42, r: 0.7, opacity: 0.5, delay: '1.8s' },
  { x: 430, y: 218, r: 1.2, opacity: 0.5, delay: '3.2s' },
  { x: 586, y: 44, r: 1.1, opacity: 0.65, delay: '1.1s' },
  { x: 622, y: 126, r: 0.8, opacity: 0.45, delay: '2.4s' },
  { x: 610, y: 268, r: 1.4, opacity: 0.6, delay: '0.3s' },
  { x: 70, y: 260, r: 1, opacity: 0.45, delay: '1.6s' },
  { x: 30, y: 180, r: 0.8, opacity: 0.35, delay: '2.9s' },
  { x: 556, y: 346, r: 0.9, opacity: 0.5, delay: '0.8s' },
  { x: 470, y: 62, r: 0.7, opacity: 0.4, delay: '3.6s' },
  { x: 14, y: 390, r: 1.1, opacity: 0.4, delay: '1.9s' },
  { x: 616, y: 410, r: 0.7, opacity: 0.35, delay: '2.8s' },
]

const SCENE_SPARKLES = [
  { x: 96, y: 160, size: 9, opacity: 0.55, delay: '0.4s' },
  { x: 410, y: 252, size: 6, opacity: 0.4, delay: '1.7s' },
  { x: 568, y: 210, size: 8, opacity: 0.5, delay: '2.4s' },
  { x: 36, y: 310, size: 6, opacity: 0.35, delay: '1.1s' },
]

const FIREFLIES = [
  { x: 232, y: 386, r: 2.1, color: '#ffd89b', delay: '0s', duration: '7s' },
  { x: 356, y: 350, r: 1.5, color: '#a9ead9', delay: '1.4s', duration: '6s' },
  { x: 432, y: 470, r: 1.9, color: '#ffd89b', delay: '2.2s', duration: '8s' },
  { x: 476, y: 400, r: 1.5, color: '#ffd89b', delay: '0.6s', duration: '6.5s' },
  { x: 215, y: 440, r: 1.4, color: '#a9ead9', delay: '3s', duration: '7.5s' },
  { x: 390, y: 420, r: 1.4, color: '#a9ead9', delay: '1.9s', duration: '8s' },
  { x: 145, y: 504, r: 1.4, color: '#ffd89b', delay: '2.6s', duration: '6s' },
  { x: 558, y: 446, r: 1.7, color: '#a9ead9', delay: '0.9s', duration: '7s' },
]

const GROWTH_FIREFLIES = [
  { x: 246, y: 312, r: 1.6, color: '#f8d79b', delay: '0.3s', duration: '6s' },
  { x: 226, y: 356, r: 1.2, color: '#b4eadb', delay: '1.6s', duration: '7s' },
  { x: 372, y: 310, r: 1.4, color: '#f8d79b', delay: '2.4s', duration: '6.4s' },
  { x: 128, y: 394, r: 1.3, color: '#b4eadb', delay: '1s', duration: '8s' },
]

const FLOWERS = [
  { x: 188, y: 466, scale: 0.9, color: '#ffd392' },
  { x: 244, y: 486, scale: 0.7, color: '#f5b8a0' },
  { x: 404, y: 478, scale: 0.8, color: '#ffd392' },
  { x: 512, y: 500, scale: 0.7, color: '#bce8da' },
  { x: 330, y: 516, scale: 0.65, color: '#f5b8a0' },
]

function SceneSparkle({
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
      className="scene-star scene-star--sparkle"
      style={{ animationDelay: delay }}
      transform={`translate(${x} ${y}) scale(${size / 9})`}
      d="M0 -9 C.6 -2.7 2.7 -.6 9 0 C2.7 .6 .6 2.7 0 9 C-.6 2.7 -2.7 .6 -9 0 C-2.7 -.6 -.6 -2.7 0 -9Z"
      fill="#f6dfb7"
      opacity={opacity}
    />
  )
}

function CypressTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-2.6" y="-27" width="5.2" height="29" rx="2.6" fill="#112f32" />
      <path
        d="M0 -95 C-14 -70 -31 -43 -25 -18 C-21 -2 21 -2 25 -18 C31 -43 14 -70 0 -95Z"
        fill="url(#sp-cypress)"
      />
      <path
        d="M0 -85 C-7 -67 -16 -47 -15 -28 C-11 -18 11 -18 15 -28 C16 -47 7 -67 0 -85Z"
        fill="#8bb6a2"
        opacity=".13"
      />
      <circle cx="-8" cy="-48" r="1.3" fill="#d7e7d5" opacity=".3" />
      <circle cx="9" cy="-67" r="1" fill="#d7e7d5" opacity=".25" />
    </g>
  )
}

function RoundTree({
  x,
  y,
  scale = 1,
  warm = false,
}: {
  x: number
  y: number
  scale?: number
  warm?: boolean
}) {
  const fill = warm ? 'url(#sp-canopy-warm)' : 'url(#sp-canopy)'
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-3 0 C-5 -17 -2 -30 0 -42 C2 -30 5 -17 3 0Z" fill="#143438" />
      <circle cx="-18" cy="-46" r="24" fill={fill} />
      <circle cx="18" cy="-48" r="26" fill={fill} />
      <circle cx="0" cy="-67" r="28" fill={fill} />
      <circle cx="-11" cy="-79" r="8" fill="#d9ead9" opacity=".13" />
    </g>
  )
}

function TreeGrove() {
  return (
    <g className="scene-trees">
      <CypressTree x={108} y={478} scale={0.75} />
      <CypressTree x={146} y={468} scale={1.12} />
      <CypressTree x={184} y={474} scale={0.85} />
      <RoundTree x={222} y={476} scale={0.85} />
      <RoundTree x={508} y={472} scale={0.86} warm />
      <CypressTree x={546} y={476} scale={1.02} />
      <CypressTree x={576} y={490} scale={0.72} />
    </g>
  )
}

function PrayerFlag() {
  return (
    <g className="scene-house">
      <circle cx="448" cy="430" r="21" fill="url(#sp-window-glow)" opacity=".85" />
      <circle cx="479" cy="431" r="16" fill="url(#sp-window-glow)" opacity=".7" />
      <path
        d="M431 421 Q 464 386 497 421 L 488 429 Q 464 404 440 429Z"
        fill="#2a504e"
      />
      <path
        d="M439 418 Q 464 394 489 418"
        fill="none"
        stroke="#7da798"
        strokeWidth="1.4"
        opacity=".32"
      />
      <rect x="441" y="414" width="46" height="42" rx="3" fill="url(#sp-house-wall)" />
      <rect x="443" y="416" width="42" height="4" rx="2" fill="#f7e7c4" opacity=".35" />
      <path d="M455 456 V444 A 9 9 0 0 1 473 444 V456Z" fill="#17373a" />
      <rect x="443" y="425" width="10" height="9" rx="2" fill="#ffd794" />
      <rect x="477" y="426" width="8" height="8" rx="2" fill="#ffd794" />
      <circle cx="466" cy="447" r="1.8" fill="#e7bf8c" />
      <path d="M487 403 V379" stroke="#e8c79a" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M487 379 L506 385 L487 392Z" fill="#d88f70" />
    </g>
  )
}

export function IslandScene({ mood, level }: IslandSceneProps) {
  const moodDefinition = getMoodDefinition(mood)
  const caption = moodDefinition?.caption ?? PET_NO_MOOD_CAPTION
  const petMood = mood ?? PET_DEFAULT_MOOD
  const additionalFireflies = Math.min(Math.max(level - 1, 0), GROWTH_FIREFLIES.length)

  return (
    <div className="island-scene" data-level={Math.min(Math.max(level, 1), 5)}>
      <svg
        className="island-scene__svg"
        viewBox="0 0 640 720"
        role="img"
        aria-labelledby="island-scene-title"
      >
        <title id="island-scene-title">月夜里的心屿：棉花糖背着邮差包，坐在亮着灯的小岛岸边。</title>
        <defs>
          <radialGradient id="sp-moon" cx="35%" cy="28%" r="82%">
            <stop offset="0%" stopColor="#fff9e7" />
            <stop offset="55%" stopColor="#f4d2a4" />
            <stop offset="100%" stopColor="#e0a47e" />
          </radialGradient>
          <radialGradient id="sp-moon-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f4d09c" stopOpacity=".34" />
            <stop offset="52%" stopColor="#e7aa7e" stopOpacity=".12" />
            <stop offset="100%" stopColor="#e7aa7e" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sp-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#73b2a0" stopOpacity=".2" />
            <stop offset="55%" stopColor="#4d8a7f" stopOpacity=".08" />
            <stop offset="100%" stopColor="#4d8a7f" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sp-hill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b5a50" />
            <stop offset="100%" stopColor="#173a3a" />
          </linearGradient>
          <linearGradient id="sp-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4d8170" />
            <stop offset="45%" stopColor="#35625a" />
            <stop offset="100%" stopColor="#214643" />
          </linearGradient>
          <linearGradient id="sp-cliff" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f4040" />
            <stop offset="100%" stopColor="#091d21" />
          </linearGradient>
          <linearGradient id="sp-cypress" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#427a68" />
            <stop offset="100%" stopColor="#153b3b" />
          </linearGradient>
          <radialGradient id="sp-canopy" cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#689c84" />
            <stop offset="100%" stopColor="#1f4945" />
          </radialGradient>
          <radialGradient id="sp-canopy-warm" cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#e5a37f" />
            <stop offset="100%" stopColor="#9c5c51" />
          </radialGradient>
          <linearGradient id="sp-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c5ebdd" stopOpacity=".75" />
            <stop offset="55%" stopColor="#76b6a2" stopOpacity=".34" />
            <stop offset="100%" stopColor="#4d8f80" stopOpacity=".02" />
          </linearGradient>
          <linearGradient id="sp-house-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ecdab7" />
            <stop offset="100%" stopColor="#b59b75" />
          </linearGradient>
          <radialGradient id="sp-window-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffd998" stopOpacity=".9" />
            <stop offset="55%" stopColor="#f2b775" stopOpacity=".3" />
            <stop offset="100%" stopColor="#f2b775" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="sp-pet-body" cx="35%" cy="26%" r="85%">
            <stop offset="0%" stopColor="#fffaf1" />
            <stop offset="62%" stopColor="#f3e1c5" />
            <stop offset="100%" stopColor="#dcb992" />
          </radialGradient>
          <linearGradient id="sp-ear-inner" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f7cfc0" />
            <stop offset="100%" stopColor="#dd9b8b" />
          </linearGradient>
          <radialGradient id="sp-pet-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f1d09f" stopOpacity=".38" />
            <stop offset="48%" stopColor="#e6ae7e" stopOpacity=".14" />
            <stop offset="78%" stopColor="#7ec1ad" stopOpacity=".08" />
            <stop offset="100%" stopColor="#7ec1ad" stopOpacity="0" />
          </radialGradient>
          <filter id="sp-soft-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id="sp-blur-small" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <circle cx="322" cy="430" r="330" fill="url(#sp-halo)" />

        <g className="scene-stars">
          {SCENE_STARS.map((star, index) => (
            <circle
              key={index}
              className="scene-star"
              cx={star.x}
              cy={star.y}
              r={star.r}
              fill="#f7e8ce"
              opacity={star.opacity}
              style={{ animationDelay: star.delay }}
            />
          ))}
          {SCENE_SPARKLES.map((sparkle, index) => (
            <SceneSparkle key={`sparkle-${index}`} {...sparkle} />
          ))}
        </g>

        <g className="scene-moon">
          <circle className="scene-moon-glow" cx="505" cy="132" r="150" fill="url(#sp-moon-glow)" />
          <circle cx="505" cy="132" r="82" fill="url(#sp-moon)" />
          <circle cx="478" cy="108" r="15" fill="#bf8864" opacity=".12" />
          <circle cx="530" cy="156" r="10" fill="#bf8864" opacity=".1" />
          <circle cx="500" cy="167" r="6" fill="#bf8864" opacity=".09" />
          <ellipse
            cx="505"
            cy="132"
            rx="132"
            ry="42"
            fill="none"
            stroke="#f4e2bd"
            strokeOpacity=".23"
            strokeWidth="1.4"
            strokeDasharray="1 9"
            strokeLinecap="round"
            transform="rotate(-24 505 132)"
          />
          <circle cx="616" cy="61" r="2" fill="#f5e3c1" opacity=".7" />
          <circle cx="392" cy="186" r="1.4" fill="#f5e3c1" opacity=".5" />
        </g>

        <g className="scene-cloud scene-cloud--one" fill="#b2cfc2">
          <ellipse cx="165" cy="172" rx="114" ry="21" opacity=".1" />
          <ellipse cx="110" cy="160" rx="58" ry="13" opacity=".08" />
          <ellipse cx="224" cy="190" rx="56" ry="12" opacity=".06" />
        </g>
        <g className="scene-cloud scene-cloud--two" fill="#b2cfc2">
          <ellipse cx="558" cy="272" rx="92" ry="16" opacity=".08" />
          <ellipse cx="610" cy="258" rx="56" ry="11" opacity=".06" />
        </g>

        <g className="scene-birds" fill="none" stroke="#c7d8c5" strokeWidth="1.7" strokeLinecap="round" opacity=".35">
          <path d="M124 228 Q 131 222 138 228 Q 145 221 152 227" />
          <path d="M166 204 Q 171 199 176 204 Q 181 198 187 203" />
          <path d="M210 242 Q 215 237 220 242 Q 225 236 231 241" />
        </g>

        <g className="scene-island">
          <ellipse className="scene-island-shadow" cx="336" cy="520" rx="280" ry="84" fill="#04181c" opacity=".46" filter="url(#sp-soft-blur)" />

          <path
            d="M78 465 C120 435 160 420 206 424 C246 380 300 360 348 382 C398 346 450 338 505 376 C540 398 580 420 604 462 C548 490 460 505 330 505 C216 505 125 490 78 465Z"
            fill="url(#sp-hill)"
          />
          <path
            d="M88 486 C150 514 225 542 326 542 C436 542 528 520 592 482 C571 552 526 612 452 660 C405 692 342 704 280 685 C208 662 143 594 88 486Z"
            fill="url(#sp-cliff)"
          />
          <path
            d="M216 555 C230 588 245 630 286 679 C244 665 190 618 166 574 C183 566 199 560 216 555Z"
            fill="#071b1f"
            opacity=".55"
          />
          <path
            d="M400 553 C383 600 353 660 321 693 C364 684 412 650 445 607 C431 586 416 568 400 553Z"
            fill="#2a4d48"
            opacity=".38"
          />
          <path
            d="M76 472 C139 438 210 444 274 458 C345 430 437 424 514 446 C551 456 583 468 604 481 C554 520 460 542 330 542 C211 542 118 514 76 472Z"
            fill="url(#sp-ground)"
          />
          <path
            d="M91 479 C150 448 212 452 272 463 C344 436 436 430 512 451 C548 460 580 472 595 482"
            fill="none"
            stroke="#b4d2bd"
            strokeOpacity=".22"
            strokeWidth="2"
          />
          <path
            d="M116 502 C190 474 228 514 310 506 C386 498 432 474 474 458"
            fill="none"
            stroke="#f0d7af"
            strokeOpacity=".14"
            strokeWidth="11"
            strokeLinecap="round"
          />

          <g className="scene-roots" fill="none" stroke="#3c655d" strokeLinecap="round" opacity=".5">
            <path d="M248 618 C254 640 248 658 240 676" strokeWidth="2.2" />
            <path d="M302 672 C300 688 296 700 288 714" strokeWidth="2.6" />
            <path d="M370 640 C374 664 380 682 390 698" strokeWidth="1.8" />
            <path d="M210 584 C218 604 214 620 206 634" strokeWidth="1.5" />
          </g>

          <g className="scene-waterfall">
            <ellipse cx="528" cy="486" rx="38" ry="10" fill="#9bd2c2" opacity=".22" />
            <path
              d="M524 486 C548 492 560 508 558 530 C556 570 566 624 590 690"
              fill="none"
              stroke="url(#sp-water)"
              strokeWidth="18"
              strokeLinecap="round"
              opacity=".7"
            />
            <path
              className="scene-waterfall__shine"
              d="M524 486 C548 492 560 508 558 530 C556 570 566 624 590 690"
              fill="none"
              stroke="#e7f6ed"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray="3 15"
              opacity=".55"
            />
          </g>

          <TreeGrove />
          <PrayerFlag />

          <g className="scene-flowers">
            {FLOWERS.map((flower, index) => (
              <g key={index} transform={`translate(${flower.x} ${flower.y}) scale(${flower.scale})`}>
                <path d="M0 8 C0 4 2 1 4 -1" fill="none" stroke="#72a58f" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="4" cy="-3" r="8" fill={flower.color} opacity=".16" />
                <circle cx="4" cy="-3" r="3.7" fill={flower.color} opacity=".85" />
              </g>
            ))}
          </g>

          <g className="scene-rock">
            <path
              d="M204 478 C228 458 264 452 300 456 C339 450 376 458 396 480 C374 496 340 500 300 500 C260 500 224 494 204 478Z"
              fill="#17383a"
            />
            <path
              d="M228 476 C258 462 340 460 372 474"
              fill="none"
              stroke="#4b7b6c"
              strokeOpacity=".42"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>

          <SpiritPet mood={petMood} level={level} />

          <g className="scene-float scene-float--left" opacity=".8">
            <path
              d="M62 372 C74 362 94 362 104 372 C98 388 88 398 80 406 C68 394 58 384 62 372Z"
              fill="#1a3b3d"
            />
            <path d="M79 369 C77 357 82 350 90 345 C92 356 88 365 84 370Z" fill="#4f8270" />
            <circle cx="74" cy="387" r="2" fill="#f5d39b" opacity=".6" />
          </g>
          <g className="scene-float scene-float--right" opacity=".7">
            <path
              d="M600 320 C610 311 625 312 633 322 C628 336 619 345 611 351 C602 342 596 332 600 320Z"
              fill="#1a3b3d"
            />
            <path d="M613 319 C612 310 616 305 623 301 C624 310 621 316 617 320Z" fill="#4f8270" />
          </g>
        </g>

        <g className="scene-mist" filter="url(#sp-soft-blur)" fill="#87b4a5">
          <ellipse cx="160" cy="690" rx="186" ry="30" opacity=".16" />
          <ellipse cx="454" cy="664" rx="212" ry="26" opacity=".13" />
          <ellipse cx="306" cy="706" rx="220" ry="24" opacity=".14" />
        </g>

        <g className="scene-foreground" fill="#071b1f" opacity=".92">
          <path d="M0 720 C12 640 58 584 118 600 C118 650 92 692 70 720Z" />
          <path d="M640 720 C632 650 596 604 548 612 C552 660 572 697 590 720Z" opacity=".85" />
        </g>

        <g className="scene-fireflies">
          {FIREFLIES.map((firefly, index) => (
            <g key={index}>
              <circle cx={firefly.x} cy={firefly.y} r={firefly.r * 4.5} fill={firefly.color} opacity=".1" />
              <circle
                className="scene-firefly"
                cx={firefly.x}
                cy={firefly.y}
                r={firefly.r}
                fill={firefly.color}
                style={{ animationDelay: firefly.delay, animationDuration: firefly.duration }}
              />
            </g>
          ))}
          {GROWTH_FIREFLIES.slice(0, additionalFireflies).map((firefly, index) => (
            <g key={`growth-${index}`}>
              <circle cx={firefly.x} cy={firefly.y} r={firefly.r * 4.5} fill={firefly.color} opacity=".1" />
              <circle
                className="scene-firefly scene-firefly--growth"
                cx={firefly.x}
                cy={firefly.y}
                r={firefly.r}
                fill={firefly.color}
                style={{ animationDelay: firefly.delay, animationDuration: firefly.duration }}
              />
            </g>
          ))}
        </g>
      </svg>

      <div className="island-scene__murmur" aria-live="polite">
        <span className="island-scene__murmur-label">
          <SparkleIcon />
          棉花糖的今日低语
        </span>
        <p>{caption}</p>
      </div>
    </div>
  )
}

