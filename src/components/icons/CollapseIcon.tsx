export interface CollapseIconProps {
  size?: number
  className?: string
}

export function CollapseIcon({ size = 20, className }: CollapseIconProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="12" cy="12" r="10" fill="#F5F9FF" stroke="#1E90FF"/>
      <path d="M13.5 7.5L9 12l4.5 4.5" fill="none" stroke="#1E90FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

