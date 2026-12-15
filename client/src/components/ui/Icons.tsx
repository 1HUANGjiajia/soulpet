import type { ReactNode, SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

function Icon({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </Icon>
  )
}

export function ArrowDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v15" />
      <path d="m6 13 6 6 6-6" />
    </Icon>
  )
}

export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="3" />
      <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" />
      <path d="M12 14.5v2.2" />
    </Icon>
  )
}

export function SparkleIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M12 2.6c.55 5.1 3.1 7.65 8.2 8.2-5.1.55-7.65 3.1-8.2 8.2-.55-5.1-3.1-7.65-8.2-8.2 5.1-.55 7.65-3.1 8.2-8.2Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function MoonIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8.2 8.2 0 1 0 10.1 10.1Z" />
    </Icon>
  )
}

export function RefreshIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20 11a8.2 8.2 0 0 0-14.8-4.9L3 8.5" />
      <path d="M3 4.5v4h4" />
      <path d="M4 13a8.2 8.2 0 0 0 14.8 4.9L21 15.5" />
      <path d="M21 19.5v-4h-4" />
    </Icon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Icon>
  )
}

export function SendIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M21 3.8 3.6 10.2l6.1 2.4 2.3 6.3L21 3.8Z" />
      <path d="m9.7 12.6 4.6-4.6" />
    </Icon>
  )
}

export function PenIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m4 20 4.2-1 10.6-10.6a2.2 2.2 0 0 0 0-3.1l-.1-.1a2.2 2.2 0 0 0-3.1 0L5 15.8 4 20Z" />
      <path d="m14.3 6.9 2.8 2.8" />
    </Icon>
  )
}

export function EnvelopeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="m4.8 8 7.2 5.2L19.2 8" />
    </Icon>
  )
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 9 6 6 6-6" />
    </Icon>
  )
}

export function IslandIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.2 15.6c2.3-4.2 5-6.2 8.4-6.2 3.3 0 6 2 8.2 6.2" />
      <path d="M2.7 18.2c3-1.7 6.1-1.7 9.3 0s6.2 1.7 9.3 0" />
      <path
        d="M11.8 3.1c.32 2.4 1.25 3.33 3.65 3.65-2.4.32-3.33 1.25-3.65 3.65-.32-2.4-1.25-3.33-3.65-3.65 2.4-.32 3.33-1.25 3.65-3.65Z"
        fill="currentColor"
        stroke="none"
      />
    </Icon>
  )
}

export function TideIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.5 8.5c2.3 0 2.3-1.8 4.7-1.8s2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8 2.4 1.8 4.7 1.8" />
      <path d="M2.5 12.4c2.3 0 2.3-1.8 4.7-1.8s2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8 2.4 1.8 4.7 1.8" opacity=".7" />
      <path d="M2.5 16.3c2.3 0 2.3-1.8 4.7-1.8s2.4 1.8 4.8 1.8 2.4-1.8 4.8-1.8 2.4 1.8 4.7 1.8" opacity=".4" />
    </Icon>
  )
}

export function LetterIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="m4.8 8 7.2 5.2L19.2 8" />
    </Icon>
  )
}

export function GrowthIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20v-6" />
      <path d="M12 14c0-4.2 2.7-6.9 6.9-7-.1 4.3-2.7 7-6.9 7Z" />
      <path d="M12 16.5c0-3.3-2.1-5.4-5.4-5.5.1 3.4 2.1 5.5 5.4 5.5Z" />
      <path d="M8.3 20h7.4" />
    </Icon>
  )
}
