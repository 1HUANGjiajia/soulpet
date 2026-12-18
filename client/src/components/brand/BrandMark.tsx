import type { SVGProps } from 'react'

export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox='0 0 56 56'
      width='1em'
      height='1em'
      fill='none'
      aria-hidden='true'
      focusable='false'
      {...props}
    >
      <path
        d='M12 46V27C12 16.5 19.5 8 28 8C36.5 8 44 16.5 44 27V46'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
      />
      <path d='M28 43V25' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' />
      <path
        d='M28 34C21.2 33.6 17 30 16.5 24C23.1 24.2 27.2 27.5 28 34Z'
        fill='currentColor'
      />
      <path
        d='M28 30C34.4 29.5 38.2 26.1 38.9 20.5C32.7 20.7 28.8 23.8 28 30Z'
        fill='currentColor'
        opacity='.78'
      />
      <circle cx='28' cy='17' r='2.2' fill='currentColor' />
      <path
        d='M18 46H38'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
        opacity='.45'
      />
    </svg>
  )
}
