import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, fonts, spacing } from '@/lib/theme'

interface TopBarProps {
  title: string
  showBack?: boolean
  onBack?: () => void
  showHamburger?: boolean
  onHamburger?: () => void
  rightElement?: React.ReactNode
}

export function TopBar({ title, showBack, onBack, showHamburger, onHamburger, rightElement }: TopBarProps) {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.inner}>
        {showBack ? (
          <TouchableOpacity onPress={onBack} style={styles.sideSlot} hitSlop={8}>
            <Feather name="chevron-left" size={22} color={colors.greenAccent} />
          </TouchableOpacity>
        ) : showHamburger ? (
          <TouchableOpacity onPress={onHamburger} style={styles.sideSlot} hitSlop={8}>
            <Feather name="menu" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ) : (
          <View style={styles.sideSlot} />
        )}
        <Text style={styles.title}>{title}</Text>
        <View style={[styles.sideSlot, styles.rightSlot]}>
          {rightElement}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: fonts.size.lg,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  sideSlot: { minWidth: 44 },
  rightSlot: { alignItems: 'flex-end' },
})
