import type { MoodGlyphName } from '../../lib/moods'

interface MoodGlyphProps {
  glyph: MoodGlyphName
}

export function MoodGlyph({ glyph }: MoodGlyphProps) {
  if (glyph === 'sun') {
    return (
      <svg className="mood-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <circle cx="24" cy="22" r="7.4" fill="currentColor" opacity=".92" />
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".62">
          <path d="M24 5.5v4.8" />
          <path d="M24 33.7v4.8" />
          <path d="M7.5 22h4.8" />
          <path d="M35.7 22h4.8" />
          <path d="m12.2 10.2 3.4 3.4" />
          <path d="m32.4 10.2-3.4 3.4" />
          <path d="m12.2 33.8 3.4-3.4" />
          <path d="m32.4 33.8-3.4-3.4" />
        </g>
        <path
          d="M8 41c5-2.4 10.7-2.4 16 0s11 2.4 16 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".42"
        />
      </svg>
    )
  }

  if (glyph === 'leaf') {
    return (
      <svg className="mood-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path
          d="M12 31c-1-11 5.3-19 22.5-22 1.5 16.4-4.2 25.2-16.4 25.2-2.5 0-4.5-.9-6.1-3.2Z"
          fill="currentColor"
          opacity=".14"
        />
        <path
          d="M12 31c-1-11 5.3-19 22.5-22 1.5 16.4-4.2 25.2-16.4 25.2-2.5 0-4.5-.9-6.1-3.2Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M11.4 32.2c6.2-7.2 12.6-12.5 20.2-16.8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity=".65"
        />
        <path
          d="M7 40.5c5.2-1.9 10.8-1.9 16 0s10.8 1.9 16 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".38"
        />
      </svg>
    )
  }

  if (glyph === 'moon') {
    return (
      <svg className="mood-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path
          d="M30.4 8.8C21.2 10.6 15.2 17.7 16.8 26c1.3 6.5 7.4 11.2 14.4 11.7-8.5 4.8-19.2.2-22.6-9.2-3.4-9.5 2.9-20.4 12.9-22.5 3.4-.7 6.3.1 8.9 2.8Z"
          fill="currentColor"
          opacity=".86"
        />
        <path
          d="M36.6 9.8c.2 2.7 1.2 3.7 3.9 3.9-2.7.2-3.7 1.2-3.9 3.9-.2-2.7-1.2-3.7-3.9-3.9 2.7-.2 3.7-1.2 3.9-3.9Z"
          fill="currentColor"
        />
        <circle cx="38.5" cy="27.8" r="1.6" fill="currentColor" opacity=".55" />
        <path
          d="M8 40.5c5.2-1.9 10.8-1.9 16 0s10.8 1.9 16 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".34"
        />
      </svg>
    )
  }

  if (glyph === 'rain') {
    return (
      <svg className="mood-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <path
          d="M13.8 27.2c-5.2 0-8.6-3.3-8.6-7.5 0-4.9 3.8-7.7 8.1-7.5 1.8-4.5 5.9-7 10.7-7 6 0 10.1 3.6 11.1 8.4 4.9.3 8.4 3.4 8.4 7.6 0 3.9-3.4 6-7.4 6Z"
          fill="currentColor"
          opacity=".13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".72">
          <path d="M16 33.2 14.8 39" />
          <path d="M24.5 33.2 23.3 39.7" />
          <path d="M33 33.2 31.8 39" />
        </g>
      </svg>
    )
  }

  return (
    <svg className="mood-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M6.8 18.5h19.4c4.9 0 6.5-6.6 2-8-3.2-.9-5 1.8-4 4.1" />
        <path d="M12.8 25.6h23.5c5.2 0 6.2 7.2.5 7.2-2.6 0-4-1.7-3.8-3.4" />
        <path d="M8 33h15" opacity=".6" />
      </g>
      <circle cx="38.2" cy="13.6" r="1.7" fill="currentColor" opacity=".7" />
    </svg>
  )
}

