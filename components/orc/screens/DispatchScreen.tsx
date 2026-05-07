import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp, DispatchJob } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

type JobStatus = DispatchJob['status']

export function DispatchScreen() {
  const { agents, jobs, addJob, serverStatus } = useApp()
  const [command, setCommand] = useState('')
  const [selectedAgent, setSelectedAgent] = useState(agents[0]?.name || 'Morty')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [expanded, setExpanded] = useState<string[]>([])

  const toggle = (id: string) =>
    setExpanded(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const handleDispatch = () => {
    if (!command.trim()) return
    addJob({ command: command.trim(), agentName: selectedAgent, status: 'pending', timestamp: new Date() })
    setCommand('')
  }

  const formatAge = (d: Date) => {
    const mins = Math.floor((Date.now() - d.getTime()) / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    return d.toLocaleDateString()
  }

  const statusLabel: Record<JobStatus, { text: string; color: string }> = {
    pending:  { text: 'Pending',  color: colors.textMuted  },
    running:  { text: 'Running',  color: colors.greenAccent },
    complete: { text: 'Complete', color: colors.statusActive },
    failed:   { text: 'Failed',   color: '#c44' },
  }

  const serverOnline = serverStatus === 'online'

  return (
    <View style={styles.root}>
      <TopBar
        title="Send Ravens"
        rightElement={
          <View style={[styles.onlinePill, !serverOnline && styles.offlinePill]}>
            <View style={[styles.onlineDot, !serverOnline && { backgroundColor: colors.statusError }]} />
            <Text style={[styles.onlineText, !serverOnline && { color: '#c44' }]}>
              {serverOnline ? 'Mongol online' : 'Offline'}
            </Text>
          </View>
        }
      />

      {/* Compose area */}
      <View style={styles.compose}>
        {/* Agent picker pill */}
        <TouchableOpacity style={styles.agentPill} onPress={() => setPickerOpen(p => !p)} activeOpacity={0.7}>
          <OrcAvatar name={selectedAgent} size={22} />
          <Text style={styles.agentPillText}>{selectedAgent}</Text>
          <Feather name={pickerOpen ? 'chevron-up' : 'chevron-down'} size={13} color={colors.textMuted} />
        </TouchableOpacity>

        {pickerOpen && (
          <View style={styles.pickerDropdown}>
            {agents.map(a => (
              <TouchableOpacity
                key={a.id}
                style={[styles.pickerOption, selectedAgent === a.name && styles.pickerOptionActive]}
                onPress={() => { setSelectedAgent(a.name); setPickerOpen(false) }}
              >
                <OrcAvatar name={a.name} size={20} />
                <Text style={[styles.pickerOptionText, selectedAgent === a.name && { color: colors.greenAccent }]}>
                  {a.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Input row */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder={`Tell ${selectedAgent} to do something...`}
            placeholderTextColor={colors.textMuted}
            value={command}
            onChangeText={setCommand}
            multiline
          />
          <TouchableOpacity
            style={[styles.sendBtn, !command.trim() && styles.sendBtnDisabled]}
            onPress={handleDispatch}
            disabled={!command.trim()}
          >
            <Feather name="send" size={16} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Jobs feed */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.feedLabel}>Recent Ravens</Text>

        {jobs.map(job => {
          const cfg = statusLabel[job.status]
          const isExpanded = expanded.includes(job.id)

          return (
            <View key={job.id} style={[styles.jobCard, job.status === 'running' && styles.jobCardRunning]}>
              {/* Top row */}
              <View style={styles.jobHeader}>
                <OrcAvatar name={job.agentName} size={34} />
                <View style={styles.jobInfo}>
                  <Text style={styles.jobCommand} numberOfLines={isExpanded ? undefined : 2}>
                    {job.command}
                  </Text>
                  <Text style={styles.jobMeta}>{job.agentName} · {formatAge(job.timestamp)}</Text>
                </View>
                <View style={[styles.statusBadge, job.status === 'complete' && styles.statusBadgeComplete, job.status === 'running' && styles.statusBadgeRunning, job.status === 'failed' && styles.statusBadgeFailed]}>
                  <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.text}</Text>
                </View>
              </View>

              {/* Result toggle */}
              {job.result && (
                <TouchableOpacity style={styles.resultToggle} onPress={() => toggle(job.id)}>
                  <Text style={styles.resultToggleText}>{isExpanded ? '▲ Hide result' : '▼ Show result'}</Text>
                </TouchableOpacity>
              )}
              {job.result && isExpanded && (
                <View style={styles.result}>
                  <Text style={styles.resultText}>{job.result}</Text>
                </View>
              )}
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  onlinePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.greenDim,
    borderWidth: 1, borderColor: colors.green,
  },
  offlinePill: { backgroundColor: '#1a0808', borderColor: '#3a1010' },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.statusActive },
  onlineText: { fontSize: fonts.size.xs, color: colors.greenAccent, fontWeight: fonts.weight.medium },
  compose: {
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  agentPill: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  agentPillText: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.medium },
  pickerDropdown: {
    backgroundColor: colors.bgCard,
    borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, overflow: 'hidden',
  },
  pickerOption: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm },
  pickerOptionActive: { backgroundColor: colors.greenDim },
  pickerOptionText: { fontSize: fonts.size.sm, color: colors.text },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text, fontSize: fonts.size.sm,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: radius.md,
    backgroundColor: colors.green,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.35 },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 100, gap: spacing.sm },
  feedLabel: {
    fontSize: fonts.size.xs,
    fontWeight: fonts.weight.semibold,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.xs,
  },
  jobCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  jobCardRunning: { borderColor: colors.greenAccent + '70' },
  jobHeader: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm,
    padding: spacing.md,
  },
  jobInfo: { flex: 1 },
  jobCommand: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.text },
  jobMeta: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 4 },
  statusBadge: {
    paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  statusBadgeComplete: { backgroundColor: colors.greenDim + '80', borderColor: colors.green },
  statusBadgeRunning: { backgroundColor: colors.greenDim, borderColor: colors.greenAccent },
  statusBadgeFailed: { backgroundColor: '#1a0808', borderColor: '#5a1a1a' },
  statusText: { fontSize: fonts.size.xs, fontWeight: fonts.weight.medium },
  resultToggle: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  resultToggleText: { fontSize: fonts.size.xs, color: colors.textMuted },
  result: {
    margin: spacing.md, marginTop: 0,
    padding: spacing.md,
    backgroundColor: colors.bgMuted,
    borderRadius: radius.md,
  },
  resultText: { fontSize: fonts.size.xs, color: colors.textMuted, lineHeight: 18 },
})
