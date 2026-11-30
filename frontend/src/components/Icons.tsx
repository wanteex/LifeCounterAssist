import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

/** Stroke icons drawn for the app (no emoji). Decorative by default: pass aria-label and aria-hidden={false} otherwise. */
function Icon({ children, strokeWidth = 1.8, ...props }: IconProps) {
  return (
    <svg
      width={18}
      height={18}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  )
}

export const IconSwords = (p: IconProps) => (
  <Icon {...p}>
    <path d="M5 19L19 5M14 5h5v5M5 5l14 14M5 14v5h5" />
  </Icon>
)
export const IconChevronUp = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M6 15l6-6 6 6" />
  </Icon>
)
export const IconChevronDown = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M6 9l6 6 6-6" />
  </Icon>
)
export const IconChevronRight = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M9 6l6 6-6 6" />
  </Icon>
)
export const IconDice = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 2l9 5v10l-9 5-9-5V7z" />
    <path d="M12 22V12M21 7l-9 5-9-5" />
  </Icon>
)
export const IconClockwise = (p: IconProps) => (
  <Icon {...p}>
    <path d="M20 12a8 8 0 1 1-2.34-5.66" />
    <path d="M20 4v4h-4" />
  </Icon>
)
export const IconClose = (p: IconProps) => (
  <Icon strokeWidth={2} {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
)
export const IconDrop = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />
  </Icon>
)
export const IconPlay = (p: IconProps) => (
  <Icon strokeWidth={2} data-icon="play" {...p}>
    <path d="M7 5l12 7-12 7z" />
  </Icon>
)
export const IconPause = (p: IconProps) => (
  <Icon strokeWidth={2} data-icon="pause" {...p}>
    <path d="M9 5v14M15 5v14" />
  </Icon>
)
