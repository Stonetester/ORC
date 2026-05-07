import { View, Text, StyleSheet } from 'react-native'
import { colors, fonts } from '@/lib/theme'

interface OrcAvatarProps {
  name: string
  size?: number
}

export function OrcAvatar({ name, size = 40 }: OrcAvatarProps) {
  const fontSize = Math.round(size * 0.38)
  const borderRad = Math.round(size * 0.22)

  return (
    <View style={[styles.avatar, { width: size, height: size, borderRadius: borderRad }]}>
      <Text style={[styles.letter, { fontSize }]}>{name.charAt(0).toUpperCase()}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.greenDim,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.green,
  },
  letter: {
    color: colors.greenAccent,
    fontWeight: fonts.weight.bold,
  },
})
