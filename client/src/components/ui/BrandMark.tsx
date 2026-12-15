import type { SVGProps } from 'react'

export function BrandMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      width="1em"
      height="1em"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="24" cy="24" r="22.5" stroke="currentColor" strokeOpacity=".28" />
      <path
        d="M10 31.5c4.2-7 8.4-9.8 14-9.8s9.8 2.8 14 9.8"
        fill="currentColor"
        fillOpacity=".12"
      />
      <path
        d="M8.5 34c4.9-2.7 9.1-2.7 14 0s9.1 2.7 14.5 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M24 8.2c.5 4.4 2.2 6.1 6.6 6.6-4.4.5-6.1 2.2-6.6 6.6-.5-4.4-2.2-6.1-6.6-6.6 4.4-.5 6.1-2.2 6.6-6.6Z"
        fill="currentColor"
      />
      <circle cx="34.2" cy="12.2" r="1.15" fill="currentColor" opacity=".75" />
    </svg>
  )
}

