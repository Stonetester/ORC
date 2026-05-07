import { Feather } from '@expo/vector-icons'
import { IconName } from '@/lib/icons'
import { colors } from '@/lib/theme'

interface IconProps {
  name: IconName
  size?: number
  color?: string
}

export function Icon({ name, size = 20, color = colors.textMuted }: IconProps) {
  return <Feather name={name as any} size={size} color={color} />
}
