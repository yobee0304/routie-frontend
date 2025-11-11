import { Icon, IconProps } from './Icon'

export function MenuIcon(props: IconProps): JSX.Element {
  return (
    <Icon {...props}>
      <circle cx="5" cy="12" r="1"></circle>
      <circle cx="12" cy="12" r="1"></circle>
      <circle cx="19" cy="12" r="1"></circle>
    </Icon>
  )
}

