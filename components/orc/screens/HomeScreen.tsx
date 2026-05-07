import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

interface Props {
  onNewSession?: () => void
  onOpenDrawer?: () => void
}

const AGENT_COLORS: Record<string, string> = {
  Morty:   '#3d8c3d',
  Toto:    '#2a7a9a',
  Atlas:   '#8a5c2a',
  Coin:    '#6a3d8a',
  Scribble:'#2a6a4a',
}

function agentColor(name: string) {
  return AGENT_COLORS[name] ?? colors.greenAccent
}

export function HomeScreen({ onOpenDrawer }: Props) {
  const { agents, server, serverStatus, setCurrentScreen, setSelectedAgentId, activity, jobs } = useApp()

  const statusColor =
    serverStatus === 'online' ? colors.statusActive :
    serverStatus === 'waking' ? colors.statusWaking :
    colors.statusError

  const statusLabel =
    serverStatus === 'online' ? 'Online' :
    serverStatus === 'waking' ? 'Waking…' : 'Offline'

  const activeAgents  = agents.filter(a => a.status === 'active')
  const idleAgents    = agents.filter(a => a.status === 'idle')
  const pendingApprovals = activity.filter(e => e.needsApproval)
  const recentActivity = activity.filter(e => !e.needsApproval).slice(0, 3)

  const formatAge = (d: Date) => {
    const mins = Math.floor((Date.now() - d.getTime()) / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    return `${hrs}h ago`
  }

  return (
    <View style={styles.root}>
      <TopBar
        title="ORC"
        showHamburger
        onHamburger={onOpenDrawer}
        rightElement={
          <View style={[styles.serverPill, { borderColor: statusColor + '60' }]}>
            <View style={[styles.serverDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.serverPillText, { color: statusColor }]}>
              {server.name} · {statusLabel}
            </Text>
          </View>
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* ── Approval banner ── */}
        {pendingApprovals.length > 0 && (
          <TouchableOpacity
            style={styles.approvalBanner}
            onPress={() => setCurrentScreen('activity')}
            activeOpacity={0.8}
          >
            <Feather name="alert-circle" size={16} color={colors.statusWaking} />
            <Text style={styles.approvalText}>
              {pendingApprovals.length} task{pendingApprovals.length > 1 ? 's' : ''} awaiting your approval
            </Text>
            <Feather name="chevron-right" size={14} color={colors.statusWaking} />
          </TouchableOpacity>
        )}

        {/* ── Machine card ── */}
        <View style={styles.machineCard}>
          <View style={styles.machineHeader}>
            <View style={styles.machineTitle}>
              <View style={[styles.machineDot, { backgroundColor: statusColor }]} />
              <Text style={styles.machineName}>{server.name}</Text>
              <Text style={styles.machineIp}>{server.host}</Text>
            </View>
            <Text style={styles.machineModel}>{server.currentModel}</Text>
          </View>
          <View style={styles.machineStats}>
            <View style={styles.machineStat}>
              <Text style={styles.machineStatVal}>{agents.length}</Text>
              <Text style={styles.machineStatLabel}>agents</Text>
            </View>
            <View style={styles.machineStatDivider} />
            <View style={styles.machineStat}>
              <Text style={[styles.machineStatVal, { color: colors.greenAccent }]}>{activeAgents.length}</Text>
              <Text style={styles.machineStatLabel}>active</Text>
            </View>
            <View style={styles.machineStatDivider} />
            <View style={styles.machineStat}>
              <Text style={styles.machineStatVal}>{idleAgents.length}</Text>
              <Text style={styles.machineStatLabel}>idle</Text>
            </View>
          </View>
        </View>

        {/* ── Active agents ── */}
        {activeAgents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ACTIVE NOW</Text>
            {activeAgents.map(agent => {
              const currentJob = jobs.find(j => j.agentName === agent.name && j.status === 'running')
              const col = agentColor(agent.name)
              return (
                <TouchableOpacity
                  key={agent.id}
                  style={[styles.agentRow, { borderLeftColor: col }]}
                  onPress={() => { setSelectedAgentId(agent.id); setCurrentScreen('agent-detail') }}
                  activeOpacity={0.75}
                >
                  <OrcAvatar name={agent.name} size={36} />
                  <View style={styles.agentInfo}>
                    <View style={styles.agentNameRow}>
                      <Text style={styles.agentName}>{agent.name}</Text>
                      <View style={[styles.activeBadge, { backgroundColor: col + '30', borderColor: col + '80' }]}>
                        <View style={[styles.activePulse, { backgroundColor: col }]} />
                        <Text style={[styles.activeBadgeText, { color: col }]}>Working</Text>
                      </View>
                    </View>
                    <Text style={styles.agentTask} numberOfLines={1}>
                      {currentJob ? currentJob.command : `Running ${agent.role.toLowerCase()}`}
                    </Text>
                    <Text style={styles.agentMeta}>{agent.model} · {agent.role}</Text>
                  </View>
                  <Feather name="chevron-right" size={14} color={colors.textDim} />
                </TouchableOpacity>
              )
            })}
          </View>
        )}

        {/* ── Idle agents ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>IDLE</Text>
          <View style={styles.idleGrid}>
            {idleAgents.map(agent => {
              const col = agentColor(agent.name)
              return (
                <TouchableOpacity
                  key={agent.id}
                  style={styles.idleCard}
                  onPress={() => { setSelectedAgentId(agent.id); setCurrentScreen('agent-detail') }}
                  activeOpacity={0.75}
                >
                  <OrcAvatar name={agent.name} size={32} />
                  <Text style={styles.idleName}>{agent.name}</Text>
                  <Text style={styles.idleRole} numberOfLines={1}>{agent.role}</Text>
                  <View style={[styles.idleDot, { backgroundColor: colors.statusIdle }]} />
                </TouchableOpacity>
              )
            })}
          </View>
        </View>

        {/* ── Recent activity strip ── */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>
            <TouchableOpacity onPress={() => setCurrentScreen('activity')} hitSlop={8}>
              <Text style={styles.seeAll}>See all →</Text>
            </TouchableOpacity>
          </View>
          {recentActivity.map(ev => (
            <View key={ev.id} style={styles.activityRow}>
              <View style={[styles.activityDot, { backgroundColor: agentColor(ev.agentName) }]} />
              <View style={styles.activityInfo}>
                <Text style={styles.activityAgent}>{ev.agentName}</Text>
                <Text style={styles.activityAction} numberOfLines={1}>{ev.action}</Text>
              </View>
              <Text style={styles.activityAge}>{formatAge(ev.timestamp)}</Text>
            </View>
          ))}
        </View>

      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 120, gap: spacing.md },

  serverPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.full, backgroundColor: colors.greenDim, borderWidth: 1,
  },
  serverDot: { width: 6, height: 6, borderRadius: 3 },
  serverPillText: { fontSize: fonts.size.xs, fontWeight: fonts.weight.medium },

  approvalBanner: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: '#2a1a08', borderWidth: 1, borderColor: colors.statusWaking + '80',
    borderRadius: radius.lg, padding: spacing.md,
  },
  approvalText: { flex: 1, fontSize: fonts.size.sm, color: colors.statusWaking, fontWeight: fonts.weight.medium },

  machineCard: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border, padding: spacing.md, gap: spacing.md,
  },
  machineHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  machineTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  machineDot: { width: 8, height: 8, borderRadius: 4 },
  machineName: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  machineIp: { fontSize: fonts.size.xs, color: colors.textMuted },
  machineModel: { fontSize: fonts.size.xs, color: colors.textMuted },
  machineStats: { flexDirection: 'row', alignItems: 'center' },
  machineStat: { flex: 1, alignItems: 'center', gap: 2 },
  machineStatVal: { fontSize: fonts.size.xl, fontWeight: fonts.weight.bold, color: colors.text },
  machineStatLabel: { fontSize: fonts.size.xs, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  machineStatDivider: { width: 1, height: 28, backgroundColor: colors.border },

  section: { gap: spacing.sm },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLabel: {
    fontSize: fonts.size.xs, fontWeight: fonts.weight.semibold,
    color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase',
  },
  seeAll: { fontSize: fonts.size.xs, color: colors.greenAccent },

  agentRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    borderLeftWidth: 3, padding: spacing.md,
  },
  agentInfo: { flex: 1, gap: 3 },
  agentNameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  agentName: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  activeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.sm, paddingVertical: 2,
    borderRadius: radius.full, borderWidth: 1,
  },
  activePulse: { width: 5, height: 5, borderRadius: 3 },
  activeBadgeText: { fontSize: 10, fontWeight: fonts.weight.semibold },
  agentTask: { fontSize: fonts.size.sm, color: colors.text, opacity: 0.75 },
  agentMeta: { fontSize: fonts.size.xs, color: colors.textMuted },

  idleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  idleCard: {
    flex: 1, minWidth: 80, maxWidth: 120,
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, alignItems: 'center', gap: spacing.xs,
  },
  idleName: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.text },
  idleRole: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
  idleDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },

  activityRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  activityDot: { width: 7, height: 7, borderRadius: 4, marginTop: 1 },
  activityInfo: { flex: 1 },
  activityAgent: { fontSize: fonts.size.xs, fontWeight: fonts.weight.semibold, color: colors.textMuted },
  activityAction: { fontSize: fonts.size.sm, color: colors.text },
  activityAge: { fontSize: fonts.size.xs, color: colors.textMuted },
})
