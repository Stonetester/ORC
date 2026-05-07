import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Modal, Animated } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '@/lib/app-context'
import { OrcAvatar } from './OrcAvatar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

interface Props {
  visible: boolean
  onClose: () => void
}

const NAV_ITEMS = [
  { id: 'home',     label: 'Stronghold',  icon: 'home'       },
  { id: 'board',    label: 'Warboard',    icon: 'trello'     },
  { id: 'dispatch', label: 'Send Ravens', icon: 'send'       },
  { id: 'activity', label: 'War Log',     icon: 'activity'   },
  { id: 'usage',    label: 'War Chest',   icon: 'bar-chart-2'},
  { id: 'agents',   label: 'The Horde',   icon: 'users'      },
  { id: 'wiki',     label: 'Grimoire',    icon: 'book'       },
  { id: 'settings', label: 'Forge',       icon: 'settings'   },
] as const

const STARRED = [
  { name: 'Morty', icon: '★' },
  { name: 'Coin',  icon: '★' },
]

const RECENT_SESSIONS = [
  'Refactor auth module',
  'Q2 expense analysis',
  'Search vault for tax docs',
  'Meeting notes cleanup',
  'Deploy script review',
]

export function SideDrawer({ visible, onClose }: Props) {
  const { currentScreen, setCurrentScreen, agents } = useApp()
  const insets = useSafeAreaInsets()

  const navigate = (id: string) => {
    setCurrentScreen(id)
    onClose()
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        {/* Drawer panel — left side */}
        <View style={[styles.drawer, { paddingTop: insets.top }]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.appName}>ORChestrator</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Feather name="x" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Main nav */}
            {NAV_ITEMS.map(item => {
              const active = currentScreen === item.id
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.navItem, active && styles.navItemActive]}
                  onPress={() => navigate(item.id)}
                  activeOpacity={0.7}
                >
                  <Feather
                    name={item.icon as any}
                    size={17}
                    color={active ? colors.greenAccent : colors.textMuted}
                  />
                  <Text style={[styles.navLabel, active && styles.navLabelActive]}>{item.label}</Text>
                </TouchableOpacity>
              )
            })}

            {/* Starred */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>STARRED</Text>
            </View>
            {STARRED.map(s => (
              <TouchableOpacity
                key={s.name}
                style={styles.navItem}
                onPress={() => {
                  const agent = agents.find(a => a.name === s.name)
                  if (agent) navigate('agent-detail')
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.starIcon}>★</Text>
                <Text style={styles.navLabel}>{s.name}</Text>
              </TouchableOpacity>
            ))}

            {/* Recent Sessions */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>RECENT SESSIONS</Text>
            </View>
            {RECENT_SESSIONS.map(title => (
              <TouchableOpacity
                key={title}
                style={styles.navItem}
                onPress={() => navigate('sessions')}
                activeOpacity={0.7}
              >
                <Feather name="clock" size={14} color={colors.textDim} />
                <Text style={styles.recentLabel} numberOfLines={1}>{title}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* User footer */}
          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
            <OrcAvatar name="K" size={36} />
            <View style={styles.footerInfo}>
              <Text style={styles.footerName}>Keaton</Text>
              <Text style={styles.footerEmail}>keatonwdick@gmail.com</Text>
            </View>
            <TouchableOpacity onPress={() => { navigate('settings') }} hitSlop={8}>
              <Feather name="settings" size={17} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Backdrop — right side, tapping closes */}
        <TouchableOpacity style={styles.backdrop} onPress={onClose} activeOpacity={1} />
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: 'row' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  drawer: {
    width: 260,
    backgroundColor: colors.bgCard,
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  appName: {
    fontSize: fonts.size.base,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  scroll: { flex: 1 },
  scrollContent: { paddingVertical: spacing.sm },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
  },
  navItemActive: {
    backgroundColor: colors.greenDim,
  },
  navLabel: {
    fontSize: fonts.size.sm,
    color: colors.textMuted,
    fontWeight: fonts.weight.medium,
  },
  navLabelActive: { color: colors.text },
  sectionHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: fonts.weight.semibold,
    color: colors.textDim,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  starIcon: {
    fontSize: 14,
    color: colors.ember,
    width: 17,
    textAlign: 'center',
  },
  recentLabel: {
    fontSize: fonts.size.xs,
    color: colors.textMuted,
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerInfo: { flex: 1 },
  footerName: { fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold, color: colors.text },
  footerEmail: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 1 },
})
