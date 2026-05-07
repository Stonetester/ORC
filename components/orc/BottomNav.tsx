import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, fonts, spacing } from '@/lib/theme'
import { useApp } from '@/lib/app-context'

const tabs = [
  { id: 'home',     label: 'Keep',     icon: 'home'       },
  { id: 'board',    label: 'Warboard', icon: 'trello'     },
  { id: 'dispatch', label: 'Ravens',   icon: 'send'       },
  { id: 'activity', label: 'War Log',  icon: 'activity'   },
  { id: 'usage',    label: 'Chest',    icon: 'bar-chart-2'},
] as const

export function BottomNav() {
  const { currentScreen, setCurrentScreen } = useApp()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + spacing.xs }]}>
      {tabs.map(tab => {
        const active = currentScreen === tab.id
        return (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setCurrentScreen(tab.id)}
            style={styles.tab}
            hitSlop={4}
          >
            <Feather
              name={tab.icon as any}
              size={20}
              color={active ? colors.greenAccent : colors.textMuted}
            />
            <Text style={[styles.label, active && styles.labelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.bgCard,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  label: {
    fontSize: fonts.size.xs,
    color: colors.textMuted,
    fontWeight: fonts.weight.medium,
  },
  labelActive: {
    color: colors.greenAccent,
  },
})
