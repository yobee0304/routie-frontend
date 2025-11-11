import { Icon, IconProps } from './Icon'

export interface ChevronDownIconProps extends IconProps {
  expanded?: boolean
}

export function ChevronDownIcon({ expanded, className, ...props }: ChevronDownIconProps): JSX.Element {
  return (
    <Icon
      {...props}
      className={className}
    >
      <polyline points="6 9 12 15 18 9"></polyline>
    </Icon>
  )
}

