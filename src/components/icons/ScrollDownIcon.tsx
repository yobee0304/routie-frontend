import { Icon, IconProps } from './Icon'

export function ScrollDownIcon(props: IconProps): JSX.Element {
  return (
    <Icon {...props}>
      <path d="M12 5v14"></path>
      <path d="M19 12l-7 7-7-7"></path>
    </Icon>
  )
}

