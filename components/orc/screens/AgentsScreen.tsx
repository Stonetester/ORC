import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native'
import { ScrollView } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { StatusDot } from '../StatusDot'
import { colors, fonts, spacing, radius } from '@/lib/theme'

export function AgentsScreen() {
  const { agents, setCurrentScreen, setSelectedAgentId } = useApp()

  return (
    <View style={styles.root}>
      <TopBar
        title="Agents"
        rightElement={
          <TouchableOpacity hitSlop={8}>
            <Feather name="filter" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {agents.map((agent, i) => {
          const isActive = agent.status === 'active'
          return (
            <TouchableOpacity
              key={agent.id}
              style={[styles.row, i < agents.length - 1 && styles.rowBorder]}
              onPress={() => {
                setSelectedAgentId(agent.id)
                setCurrentScreen('agent-detail')
              }}
              activeOpacity={0.7}
            >
              <OrcAvatar name={agent.name} size={44} />
              <View style={styles.info}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{agent.name}</Text>
                  <StatusDot status={agent.status} size="md" />
                </View>
                <Text style={styles.role}>{agent.role}</Text>
                <Text style={[styles.activity, { color: isActive ? colors.statusActive : colors.textMuted }]}>
                  {isActive ? 'Active now' : 'Last active 2h ago'}
                </Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {/* Search bar */}
      <View style={styles.searchBar}>
        <Feather name="search" size={16} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search agents..."
          placeholderTextColor={colors.textMuted}
        />
      </View>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Feather name="plus" size={24} color={colors.text} />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { paddingBottom: 120 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.bgCard,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  name: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  role: { fontSize: fonts.size.sm, color: colors.textMuted, marginTop: 1 },
  activity: { fontSize: fonts.size.xs, marginTop: 2 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    margin: spacing.lg, marginBottom: spacing.xl,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  searchInput: { flex: 1, fontSize: fonts.size.sm, color: colors.text },
  fab: {
    position: 'absolute', bottom: 90, right: spacing.lg,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.green,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.greenAccent,
    shadowColor: colors.greenAccent, shadowOpacity: 0.25, shadowRadius: 8, elevation: 6,
  },
})
