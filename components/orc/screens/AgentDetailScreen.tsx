import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { StatusDot } from '../StatusDot'
import { colors, fonts, spacing, radius } from '@/lib/theme'

const CAPABILITIES: Record<string, string[]> = {
  '1': ['Code generation', 'File editing', 'Web search', 'Image analysis'],
  '2': ['Task planning', 'File editing', 'Code execution'],
  '3': ['Vault search', 'Document retrieval', 'Summarization'],
  '4': ['Finance Q&A', 'Data analysis', 'Spreadsheet editing'],
  '5': ['Note taking', 'Summarization', 'Drafting'],
}

const MODEL_PREFS: Record<string, { primary: string; fallback: string; claudeFor: string; codexFor: string }> = {
  '1': { primary: 'qwen3:8b  (local)', fallback: 'claude-3.5-sonnet', claudeFor: 'Complex reasoning',  codexFor: 'Code completion'  },
  '2': { primary: 'llama3.2:3b  (local)', fallback: 'claude-3.5-sonnet', claudeFor: 'Multi-step planning', codexFor: 'Code completion' },
  '3': { primary: 'phi3:mini  (local)', fallback: 'claude-3-haiku', claudeFor: 'Summarization', codexFor: '—'             },
  '4': { primary: 'deepseek-r1:8b  (local)', fallback: 'claude-3.5-sonnet', claudeFor: 'Complex analysis', codexFor: '—'  },
  '5': { primary: 'llama3.2:3b  (local)', fallback: 'claude-3-haiku', claudeFor: 'Long-form writing', codexFor: '—'       },
}

export function AgentDetailScreen({ fromScreen = 'home' }: { fromScreen?: string }) {
  const { agents, sessions, selectedAgentId, setCurrentScreen } = useApp()

  const agent = agents.find(a => a.id === selectedAgentId)
  if (!agent) return null

  const agentSessions = sessions.filter(s => s.agentId === selectedAgentId)
  const caps = CAPABILITIES[agent.id] || []
  const prefs = MODEL_PREFS[agent.id] || MODEL_PREFS['1']

  return (
    <View style={styles.root}>
      <TopBar
        title={agent.name}
        showBack
        onBack={() => setCurrentScreen(fromScreen)}
        rightElement={
          <TouchableOpacity hitSlop={8}>
            <Feather name="star" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Agent header */}
        <View style={styles.header}>
          <OrcAvatar name={agent.name} size={52} />
          <View style={styles.headerInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{agent.name}</Text>
              <TouchableOpacity hitSlop={8}>
                <Feather name="edit-2" size={13} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.role}>{agent.role}</Text>
          </View>
        </View>

        {/* New Session + gear */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.newSessionBtn}
            onPress={() => setCurrentScreen('session-detail')}
            activeOpacity={0.8}
          >
            <Feather name="play" size={14} color={colors.text} />
            <Text style={styles.newSessionText}>New Session</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.gearBtn}>
            <Feather name="settings" size={16} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Token Usage */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Token Usage (This Month)</Text>
            <View style={styles.tokenTotalRow}>
              <Text style={styles.tokenTotal}>26.4k</Text>
              <Text style={styles.tokenSub}>  (15.9k / 4.4k out)</Text>
            </View>
          </View>
          <Text style={styles.costLine}>~$0.01 ›</Text>
          <View style={styles.tokenBreakdown}>
            <View style={styles.tokenCol}>
              <Text style={styles.tokenColVal}>15.4k</Text>
              <Text style={styles.tokenColLabel}>◎ Local  Free</Text>
            </View>
            <View style={styles.tokenDivider} />
            <View style={styles.tokenCol}>
              <Text style={styles.tokenColVal}>10.3k</Text>
              <Text style={styles.tokenColLabel}>◈ Claude  $0.02</Text>
            </View>
            <View style={styles.tokenDivider} />
            <View style={styles.tokenCol}>
              <Text style={styles.tokenColVal}>4.7k</Text>
              <Text style={styles.tokenColLabel}>⌥ Codex  $0.02</Text>
            </View>
          </View>
        </View>

        {/* Recent Raids (Sessions scoped to this agent) */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recent Raids</Text>
            <TouchableOpacity onPress={() => setCurrentScreen('activity')}>
              <Text style={styles.viewAll}>War Log →</Text>
            </TouchableOpacity>
          </View>
          {agentSessions.length === 0 ? (
            <Text style={styles.empty}>No raids yet</Text>
          ) : (
            agentSessions.slice(0, 3).map(s => (
              <TouchableOpacity
                key={s.id}
                style={styles.sessionRow}
                onPress={() => setCurrentScreen('session-detail')}
                activeOpacity={0.7}
              >
                <View style={styles.sessionInfo}>
                  <Text style={styles.sessionTitle}>{s.title}</Text>
                  <Text style={styles.sessionDate}>{s.timestamp.toLocaleDateString()}</Text>
                </View>
                <Feather name="chevron-right" size={15} color={colors.textDim} />
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Capabilities */}
        {caps.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Capabilities</Text>
            <View style={styles.pillRow}>
              {caps.map(c => (
                <View key={c} style={styles.pill}>
                  <Text style={styles.pillText}>{c}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Model Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Model Preferences</Text>
          <View style={styles.prefCard}>
            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>Primary Model</Text>
              <Text style={styles.prefValue}>{prefs.primary}</Text>
            </View>
            <View style={styles.prefDivider} />
            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>Fallback Model</Text>
              <Text style={styles.prefValue}>{prefs.fallback}</Text>
            </View>
            <View style={styles.prefDivider} />
            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>Use Claude for</Text>
              <Text style={styles.prefValue}>{prefs.claudeFor}</Text>
            </View>
            <View style={styles.prefDivider} />
            <View style={styles.prefRow}>
              <Text style={styles.prefLabel}>Use Codex for</Text>
              <Text style={styles.prefValue}>{prefs.codexFor}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { paddingBottom: 100 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  name: { fontSize: fonts.size.xl, fontWeight: fonts.weight.bold, color: colors.text },
  role: { fontSize: fonts.size.sm, color: colors.textMuted, marginTop: 2 },
  actions: {
    flexDirection: 'row', gap: spacing.sm,
    padding: spacing.lg,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  newSessionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    backgroundColor: colors.green,
    borderWidth: 1, borderColor: colors.greenAccent,
  },
  newSessionText: { fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold, color: colors.text },
  gearBtn: {
    width: 40, height: 40, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bgMuted,
    alignItems: 'center', justifyContent: 'center',
  },
  section: {
    padding: spacing.lg,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.xs },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold, color: colors.text },
  tokenTotalRow: { flexDirection: 'row', alignItems: 'baseline' },
  tokenTotal: { fontSize: fonts.size.xs, color: colors.textMuted, fontFamily: 'monospace' },
  tokenSub: { fontSize: fonts.size.xs, color: colors.textDim, fontFamily: 'monospace' },
  costLine: { fontSize: fonts.size.xs, color: colors.textMuted, alignSelf: 'flex-end' },
  tokenBreakdown: {
    flexDirection: 'row',
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    paddingVertical: spacing.sm,
  },
  tokenCol: { flex: 1, alignItems: 'center', gap: 4 },
  tokenDivider: { width: 1, backgroundColor: colors.border },
  tokenColVal: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  tokenColLabel: { fontSize: 10, color: colors.textMuted },
  viewAll: { fontSize: fonts.size.xs, color: colors.greenAccent },
  empty: { fontSize: fonts.size.sm, color: colors.textMuted, textAlign: 'center', paddingVertical: spacing.md },
  sessionRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  sessionInfo: { flex: 1 },
  sessionTitle: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.medium },
  sessionDate: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 2 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  pill: {
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  pillText: { fontSize: fonts.size.xs, color: colors.textMuted, fontWeight: fonts.weight.medium },
  prefCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    overflow: 'hidden',
  },
  prefRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingVertical: 11,
  },
  prefLabel: { fontSize: fonts.size.sm, color: colors.textMuted },
  prefValue: { fontSize: fonts.size.sm, color: colors.text, fontFamily: 'monospace' },
  prefDivider: { height: 1, backgroundColor: colors.border },
})
