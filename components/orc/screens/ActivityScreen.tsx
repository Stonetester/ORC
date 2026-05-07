import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp, ActivityEvent } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

const AGENT_COLORS: Record<string, string> = {
  Morty:   '#3d8c3d',
  Toto:    '#2a7a9a',
  Atlas:   '#8a5c2a',
  Coin:    '#6a3d8a',
  Scribble:'#2a6a4a',
}
function agentColor(name: string) { return AGENT_COLORS[name] ?? colors.greenAccent }

const FILTERS = ['All', 'Toto', 'Atlas', 'Scribble', 'Coin', 'Morty'] as const

function formatAge(d: Date) {
  const mins = Math.floor((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function formatDuration(secs: number) {
  if (secs < 60) return `${secs}s`
  return `${Math.floor(secs / 60)}m ${secs % 60}s`
}

function isToday(d: Date) {
  const now = new Date()
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth()
}

export function ActivityScreen() {
  const { activity } = useApp()
  const [filter, setFilter] = useState<string>('All')
  const [artifact, setArtifact] = useState<ActivityEvent['artifact'] | null>(null)
  const [approving, setApproving] = useState<ActivityEvent | null>(null)

  const filtered = filter === 'All' ? activity : activity.filter(e => e.agentName === filter)
  const todayItems = filtered.filter(e => isToday(e.timestamp))
  const earlierItems = filtered.filter(e => !isToday(e.timestamp))

  return (
    <View style={styles.root}>
      <TopBar title="Activity" />

      {/* Agent filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterContent}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.chip, filter === f && styles.chipActive]}
            onPress={() => setFilter(f)}
          >
            {f !== 'All' && (
              <View style={[styles.chipDot, { backgroundColor: agentColor(f) }]} />
            )}
            <Text style={[styles.chipText, filter === f && styles.chipTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {todayItems.length > 0 && (
          <>
            <Text style={styles.dateLabel}>TODAY</Text>
            {todayItems.map(ev => (
              <EventRow key={ev.id} event={ev} onArtifact={setArtifact} onApprove={setApproving} />
            ))}
          </>
        )}
        {earlierItems.length > 0 && (
          <>
            <Text style={[styles.dateLabel, { marginTop: spacing.md }]}>YESTERDAY</Text>
            {earlierItems.map(ev => (
              <EventRow key={ev.id} event={ev} onArtifact={setArtifact} onApprove={setApproving} />
            ))}
          </>
        )}
        {filtered.length === 0 && (
          <Text style={styles.empty}>No activity for {filter}</Text>
        )}
      </ScrollView>

      {/* Artifact viewer sheet */}
      <Modal visible={!!artifact} transparent animationType="slide" onRequestClose={() => setArtifact(null)}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>{artifact?.name}</Text>
                <Text style={styles.sheetMeta}>{artifact?.type === 'doc' ? 'Markdown document' : artifact?.type === 'code' ? 'Code file' : 'Data output'}</Text>
              </View>
              <TouchableOpacity onPress={() => setArtifact(null)} hitSlop={8}>
                <Feather name="x" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.docPreview}>
              <Text style={styles.docH1}># {artifact?.name?.replace('.md', '')}</Text>
              <Text style={styles.docBody}>
                {'This document was created by your agent.\n\n## Overview\n\nContent would be loaded from your vault via Gitea API or SSH.\n\n## Steps\n\n1. Connect to homelab\n2. Fetch file content\n3. Render markdown here\n\n```bash\ngit pull origin main\n```'}
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Approval sheet */}
      <Modal visible={!!approving} transparent animationType="slide" onRequestClose={() => setApproving(null)}>
        <View style={styles.sheetOverlay}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Awaiting Approval</Text>
                <Text style={styles.sheetMeta}>{approving?.agentName} · {approving?.detail}</Text>
              </View>
              <TouchableOpacity onPress={() => setApproving(null)} hitSlop={8}>
                <Feather name="x" size={20} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <View style={styles.diffBlock}>
              <Text style={styles.diffText}>{approving?.approvalDiff}</Text>
            </View>
            <View style={styles.approvalActions}>
              <TouchableOpacity style={styles.rejectBtn} onPress={() => setApproving(null)}>
                <Feather name="x" size={16} color="#c44" />
                <Text style={styles.rejectText}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.approveBtn} onPress={() => setApproving(null)}>
                <Feather name="check" size={16} color={colors.text} />
                <Text style={styles.approveText}>Approve & Deploy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

function EventRow({ event, onArtifact, onApprove }: {
  event: ActivityEvent
  onArtifact: (a: ActivityEvent['artifact']) => void
  onApprove: (e: ActivityEvent) => void
}) {
  const col = agentColor(event.agentName)
  const isApproval = event.needsApproval

  return (
    <View style={styles.eventWrapper}>
      {/* Timeline line + dot */}
      <View style={styles.timelineCol}>
        <View style={[styles.timelineDot, { backgroundColor: isApproval ? colors.statusWaking : col }]} />
        <View style={styles.timelineLine} />
      </View>

      {/* Content */}
      <View style={[styles.eventCard, isApproval && styles.eventCardApproval]}>
        <View style={styles.eventHeader}>
          <OrcAvatar name={event.agentName} size={28} />
          <View style={styles.eventMeta}>
            <Text style={[styles.eventAgent, { color: col }]}>{event.agentName}</Text>
            <Text style={styles.eventTime}>{formatAge(event.timestamp)}</Text>
          </View>
        </View>

        <Text style={[styles.eventAction, isApproval && { color: colors.statusWaking }]}>
          {isApproval ? '⚠ ' : ''}{event.action}
        </Text>

        {event.detail && <Text style={styles.eventDetail}>{event.detail}</Text>}

        {!isApproval && event.tokens > 0 && (
          <Text style={styles.eventStats}>
            {event.tokens.toLocaleString()} tokens · {formatDuration(event.durationSecs)}
          </Text>
        )}

        {event.artifact && (
          <TouchableOpacity style={styles.artifactCard} onPress={() => onArtifact(event.artifact)} activeOpacity={0.8}>
            <Feather name={event.artifact.type === 'doc' ? 'file-text' : event.artifact.type === 'code' ? 'code' : 'bar-chart-2'} size={14} color={colors.greenAccent} />
            <Text style={styles.artifactName} numberOfLines={1}>{event.artifact.name}</Text>
            <Feather name="chevron-right" size={12} color={colors.textMuted} />
          </TouchableOpacity>
        )}

        {isApproval && (
          <TouchableOpacity style={styles.approvalBtn} onPress={() => onApprove(event)} activeOpacity={0.8}>
            <Text style={styles.approvalBtnText}>Review diff & approve →</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  filterScroll: { flexGrow: 0 },
  filterContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.xs },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: spacing.md, paddingVertical: 6,
    borderRadius: radius.full, backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.green, borderColor: colors.greenAccent },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  chipTextActive: { color: colors.text },

  scroll: { flex: 1 },
  content: { paddingHorizontal: spacing.lg, paddingBottom: 120, gap: 0 },
  dateLabel: {
    fontSize: fonts.size.xs, fontWeight: fonts.weight.semibold,
    color: colors.textMuted, letterSpacing: 1,
    paddingVertical: spacing.sm,
  },
  empty: { fontSize: fonts.size.sm, color: colors.textMuted, textAlign: 'center', marginTop: 60 },

  eventWrapper: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.sm },
  timelineCol: { width: 16, alignItems: 'center', paddingTop: 14 },
  timelineDot: { width: 10, height: 10, borderRadius: 5, zIndex: 1 },
  timelineLine: { flex: 1, width: 1, backgroundColor: colors.border, marginTop: 4 },

  eventCard: {
    flex: 1, backgroundColor: colors.bgCard,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, gap: spacing.xs, marginBottom: 0,
  },
  eventCardApproval: { borderColor: colors.statusWaking + '60', backgroundColor: '#1a1008' },
  eventHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  eventMeta: { flex: 1 },
  eventAgent: { fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold },
  eventTime: { fontSize: fonts.size.xs, color: colors.textMuted },
  eventAction: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.text },
  eventDetail: { fontSize: fonts.size.xs, color: colors.textMuted },
  eventStats: { fontSize: fonts.size.xs, color: colors.textDim, marginTop: 2 },

  artifactCard: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    backgroundColor: colors.greenDim, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.green,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs, marginTop: spacing.xs,
  },
  artifactName: { flex: 1, fontSize: fonts.size.xs, color: colors.greenAccent, fontWeight: fonts.weight.medium },

  approvalBtn: {
    backgroundColor: '#2a1a08', borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.statusWaking + '80',
    paddingVertical: spacing.sm, alignItems: 'center', marginTop: spacing.xs,
  },
  approvalBtnText: { fontSize: fonts.size.sm, color: colors.statusWaking, fontWeight: fonts.weight.semibold },

  // Sheet modal
  sheetOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: colors.bgCard, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.lg, gap: spacing.md, maxHeight: '80%',
  },
  sheetHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.xs,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  sheetTitle: { fontSize: fonts.size.lg, fontWeight: fonts.weight.semibold, color: colors.text },
  sheetMeta: { fontSize: fonts.size.sm, color: colors.textMuted, marginTop: 2 },
  docPreview: {
    backgroundColor: colors.bgMuted, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, gap: spacing.sm,
  },
  docH1: { fontSize: fonts.size.lg, fontWeight: fonts.weight.bold, color: colors.text },
  docBody: { fontSize: fonts.size.sm, color: colors.textMuted, lineHeight: 20 },
  diffBlock: {
    backgroundColor: '#0a0f05', borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
  },
  diffText: { fontSize: fonts.size.xs, color: '#5a9a5a', fontFamily: 'monospace', lineHeight: 20 },
  approvalActions: { flexDirection: 'row', gap: spacing.sm },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    paddingVertical: spacing.md, borderRadius: radius.lg,
    borderWidth: 1, borderColor: '#5a1a1a', backgroundColor: '#1a0808',
  },
  rejectText: { fontSize: fonts.size.base, color: '#c44', fontWeight: fonts.weight.medium },
  approveBtn: {
    flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    paddingVertical: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.green, borderWidth: 1, borderColor: colors.greenAccent,
  },
  approveText: { fontSize: fonts.size.base, color: colors.text, fontWeight: fonts.weight.semibold },
})
