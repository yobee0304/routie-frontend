import React from 'react'

export interface IconProps {
  size?: number
  className?: string
  strokeWidth?: number
}

export interface IconComponentProps extends IconProps {
  children: React.ReactNode
}

export function Icon({ size = 16, className, strokeWidth = 2, children }: IconComponentProps): JSX.Element {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  )
}

