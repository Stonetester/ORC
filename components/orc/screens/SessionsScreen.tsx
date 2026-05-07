import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { StatusDot } from '../StatusDot'
import { colors, fonts, spacing, radius } from '@/lib/theme'

const filters = ['All', 'Needs Attention', 'Complete'] as const

export function SessionsScreen({ onNewSession }: { onNewSession?: () => void }) {
  const { sessions, setCurrentScreen, setSelectedSessionId, setActiveSessionAgentName } = useApp()
  const [filter, setFilter] = useState<typeof filters[number]>('All')

  const filtered = sessions.filter(s => {
    if (filter === 'All') return true
    if (filter === 'Needs Attention') return s.status === 'needs-attention'
    return s.status === 'complete'
  })

  const today = new Date()
  const grouped = {
    thisWeek: filtered.filter(s => (today.getTime() - s.timestamp.getTime()) / 86400000 < 7),
    earlier:  filtered.filter(s => (today.getTime() - s.timestamp.getTime()) / 86400000 >= 7),
  }

  const formatTime = (d: Date) =>
    d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  const handleSelect = (s: typeof sessions[number]) => {
    setSelectedSessionId(s.id)
    setActiveSessionAgentName(s.agentName)
    setCurrentScreen('session-detail')
  }

  return (
    <View style={styles.root}>
      <TopBar
        title="Sessions"
        rightElement={
          <TouchableOpacity onPress={onNewSession} hitSlop={8}>
            <Feather name="plus" size={22} color={colors.textMuted} />
          </TouchableOpacity>
        }
      />

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.chip, filter === f && styles.chipActive]}
          >
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {grouped.thisWeek.length > 0 && (
          <>
            <Text style={styles.groupLabel}>THIS WEEK</Text>
            {grouped.thisWeek.map(s => (
              <SessionRow key={s.id} session={s} formatTime={formatTime} onPress={() => handleSelect(s)} />
            ))}
          </>
        )}
        {grouped.earlier.length > 0 && (
          <>
            <Text style={[styles.groupLabel, { marginTop: spacing.md }]}>EARLIER</Text>
            {grouped.earlier.map(s => (
              <SessionRow key={s.id} session={s} formatTime={formatTime} onPress={() => handleSelect(s)} />
            ))}
          </>
        )}
        {filtered.length === 0 && (
          <Text style={styles.empty}>No sessions found</Text>
        )}
      </ScrollView>
    </View>
  )
}

function SessionRow({ session, formatTime, onPress }: {
  session: any; formatTime: (d: Date) => string; onPress: () => void
}) {
  const dotStatus: 'active' | 'waking' | 'idle' =
    session.status === 'running' ? 'active' :
    session.status === 'needs-attention' ? 'waking' : 'idle'

  return (
    <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
      <OrcAvatar name={session.agentName} size={40} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowTitle} numberOfLines={1}>{session.title}</Text>
        <Text style={styles.rowSub}>{session.agentName}</Text>
      </View>
      <View style={styles.rowRight}>
        <Text style={styles.rowTime}>{formatTime(session.timestamp)}</Text>
        <StatusDot status={dotStatus} size="sm" />
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.green, borderColor: colors.greenAccent },
  chipText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  chipTextActive: { color: colors.text },
  scroll: { flex: 1 },
  content: { paddingBottom: 100 },
  groupLabel: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.semibold,
    color: colors.textMuted,
    letterSpacing: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.text },
  rowSub: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 2 },
  rowRight: { alignItems: 'flex-end', gap: 5 },
  rowTime: { fontSize: fonts.size.xs, color: colors.textMuted },
  empty: { fontSize: fonts.size.sm, color: colors.textMuted, textAlign: 'center', marginTop: 60 },
})
