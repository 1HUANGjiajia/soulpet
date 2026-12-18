import type { SVGProps } from 'react'

/**
 * SoulPet mark: a drop of tidal light held inside an open moon ring.
 * The gap at the upper right lets the "moon" breathe and keeps the mark
 * legible down to 20px.
 */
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
      <circle
        cx='28'
        cy='28'
        r='22'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
        strokeDasharray='104 35'
        transform='rotate(-58 28 28)'
        opacity='.9'
      />
      <path
        d='M28 11.8c5.7 7.6 9.2 12.1 9.2 16.6a9.2 9.2 0 0 1-18.4 0c0-4.5 3.5-9 9.2-16.6Z'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinejoin='round'
      />
      <circle cx='28' cy='28.4' r='2.5' fill='currentColor' />
      <path
        d='M9.8 39.6c4.6-2.5 8.8-2.5 13.4 0s8.8 2.5 13.4 0 8.8-2.5 13.4 0'
        stroke='currentColor'
        strokeWidth='1.8'
        strokeLinecap='round'
        opacity='.72'
      />
    </svg>
  )
}
