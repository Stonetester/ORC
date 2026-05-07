import { View } from 'react-native'
import { colors } from '@/lib/theme'
import { OrcStatus } from '@/lib/app-context'

interface StatusDotProps {
  status: OrcStatus | 'waking'
  size?: 'sm' | 'md'
}

export function StatusDot({ status, size = 'sm' }: StatusDotProps) {
  const dotSize = size === 'sm' ? 7 : 9
  const color =
    status === 'active' ? colors.statusActive :
    status === 'waking' ? colors.statusWaking :
    colors.statusIdle

  return (
    <View style={{ width: dotSize, height: dotSize, borderRadius: dotSize / 2, backgroundColor: color }} />
  )
}
