import { ScrollView, View, Text, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

const AGENT_COLORS: Record<string, string> = {
  Morty:      '#3d8c3d',
  Toto:       '#2a7a9a',
  Atlas:      '#8a5c2a',
  Coin:       '#6a3d8a',
  Scribble:   '#2a6a4a',
  'Claude Code': '#4a6a9a',
}
function agentColor(name: string) { return AGENT_COLORS[name] ?? colors.greenAccent }

function ProgressBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(value / max, 1)
  return (
    <View style={bar.track}>
      <View style={[bar.fill, { width: `${pct * 100}%` as any, backgroundColor: color }]} />
    </View>
  )
}
const bar = StyleSheet.create({
  track: { height: 6, backgroundColor: colors.bgMuted, borderRadius: 3, overflow: 'hidden' },
  fill:  { height: '100%', borderRadius: 3 },
})

export function UsageScreen() {
  const { usage } = useApp()

  const apiUsage   = usage.filter(u => u.source === 'claude-api')
  const codeUsage  = usage.filter(u => u.source === 'claude-code')
  const localUsage = usage.filter(u => u.source === 'local' && !u.model.startsWith('codex'))
  const codexUsage = usage.filter(u => u.source === 'local' && u.model.startsWith('codex'))

  const totalApiCost   = apiUsage.reduce((s, u) => s + u.cost, 0)
  const totalApiTokens = apiUsage.reduce((s, u) => s + u.tokens, 0)
  const apiBudget = 20

  // Per-agent totals across all sources
  const agentTotals: Record<string, { cost: number; tokens: number; calls: number }> = {}
  for (const u of usage) {
    if (!agentTotals[u.agentName]) agentTotals[u.agentName] = { cost: 0, tokens: 0, calls: 0 }
    agentTotals[u.agentName].cost   += u.cost
    agentTotals[u.agentName].tokens += u.tokens
    agentTotals[u.agentName].calls  += u.calls
  }
  const agentList = Object.entries(agentTotals)
    .sort((a, b) => b[1].cost - a[1].cost)

  const maxAgentCost = Math.max(...agentList.map(([, v]) => v.cost), 0.01)

  return (
    <View style={styles.root}>
      <TopBar
        title="Usage"
        rightElement={<Text style={styles.period}>This Month</Text>}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* ── Claude API ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIcon}>
              <Feather name="zap" size={14} color={colors.greenAccent} />
            </View>
            <Text style={styles.sectionTitle}>Claude API</Text>
            <Text style={styles.sectionCost}>${totalApiCost.toFixed(2)} / ${apiBudget}.00</Text>
          </View>
          <ProgressBar value={totalApiCost} max={apiBudget} color={totalApiCost / apiBudget > 0.8 ? colors.statusWaking : colors.greenAccent} />
          <Text style={styles.subNote}>{(totalApiTokens / 1000000).toFixed(1)}M tokens total</Text>

          {apiUsage.map((u, i) => (
            <View key={i} style={styles.modelRow}>
              <View style={[styles.modelDot, { backgroundColor: agentColor(u.agentName) }]} />
              <View style={styles.modelInfo}>
                <Text style={styles.modelName}>{u.model.replace('claude-', '')}</Text>
                <Text style={styles.modelAgent}>{u.agentName}</Text>
              </View>
              <View style={styles.modelStats}>
                <Text style={styles.modelCost}>${u.cost.toFixed(2)}</Text>
                <Text style={styles.modelTokens}>{(u.tokens / 1000).toFixed(0)}k tok</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── Claude Code ── */}
        {codeUsage.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Feather name="terminal" size={14} color="#4a8aba" />
              </View>
              <Text style={styles.sectionTitle}>Claude Code</Text>
              <Text style={[styles.sectionCost, { color: '#4a8aba' }]}>Max Plan</Text>
            </View>
            {codeUsage.map((u, i) => (
              <View key={i} style={styles.codeRow}>
                <View style={styles.codeStats}>
                  <View style={styles.codeStat}>
                    <Text style={styles.codeStatVal}>{u.calls}</Text>
                    <Text style={styles.codeStatLabel}>sessions</Text>
                  </View>
                  <View style={styles.codeStatDivider} />
                  <View style={styles.codeStat}>
                    <Text style={styles.codeStatVal}>{(u.tokens / 1000).toFixed(0)}k</Text>
                    <Text style={styles.codeStatLabel}>tokens</Text>
                  </View>
                  <View style={styles.codeStatDivider} />
                  <View style={styles.codeStat}>
                    <Text style={[styles.codeStatVal, { color: colors.greenAccent }]}>~72%</Text>
                    <Text style={styles.codeStatLabel}>of limit</Text>
                  </View>
                </View>
                <ProgressBar value={72} max={100} color="#4a8aba" />
              </View>
            ))}
          </View>
        )}

        {/* ── Codex ── */}
        {codexUsage.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIcon, { backgroundColor: '#1a1a2e' }]}>
                <Feather name="code" size={14} color="#7a9aba" />
              </View>
              <Text style={styles.sectionTitle}>Codex</Text>
              <Text style={[styles.sectionCost, { color: '#7a9aba' }]}>
                ${codexUsage.reduce((s, u) => s + u.cost, 0).toFixed(2)}
              </Text>
            </View>
            {codexUsage.map((u, i) => (
              <View key={i} style={styles.modelRow}>
                <View style={[styles.modelDot, { backgroundColor: agentColor(u.agentName) }]} />
                <View style={styles.modelInfo}>
                  <Text style={styles.modelName}>{u.model}</Text>
                  <Text style={styles.modelAgent}>{u.agentName}</Text>
                </View>
                <View style={styles.modelStats}>
                  <Text style={styles.modelCost}>${u.cost.toFixed(2)}</Text>
                  <Text style={styles.modelTokens}>{(u.tokens / 1000).toFixed(0)}k tok · {u.calls} calls</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Local / Ollama ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={[styles.sectionIcon, { backgroundColor: colors.greenDim }]}>
              <Feather name="cpu" size={14} color={colors.greenAccent} />
            </View>
            <Text style={styles.sectionTitle}>Local — Ollama</Text>
            <View style={styles.freeBadge}>
              <Text style={styles.freeBadgeText}>$0 / Free</Text>
            </View>
          </View>
          {localUsage.map((u, i) => (
            <View key={i} style={styles.modelRow}>
              <View style={[styles.modelDot, { backgroundColor: agentColor(u.agentName) }]} />
              <View style={styles.modelInfo}>
                <Text style={styles.modelName}>{u.model}</Text>
                <Text style={styles.modelAgent}>{u.agentName}</Text>
              </View>
              <View style={styles.modelStats}>
                <Text style={[styles.modelCost, { color: colors.greenAccent }]}>free</Text>
                <Text style={styles.modelTokens}>{u.calls} calls</Text>
              </View>
            </View>
          ))}
        </View>

        {/* ── By Agent ── */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>BY AGENT</Text>
          {agentList.filter(([, v]) => v.cost > 0 || v.calls > 0).map(([name, v]) => {
            const col = agentColor(name)
            return (
              <View key={name} style={styles.agentRow}>
                <View style={[styles.agentDot, { backgroundColor: col }]} />
                <Text style={styles.agentName} numberOfLines={1}>{name}</Text>
                <View style={styles.agentBar}>
                  <ProgressBar value={v.cost} max={maxAgentCost || 1} color={col} />
                </View>
                <Text style={styles.agentCost}>
                  {v.cost > 0 ? `$${v.cost.toFixed(2)}` : `${v.calls} calls`}
                </Text>
              </View>
            )
          })}
        </View>

      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 120, gap: spacing.md },
  period: { fontSize: fonts.size.sm, color: colors.textMuted },

  section: {
    backgroundColor: colors.bgCard, borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md, gap: spacing.sm,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionIcon: {
    width: 26, height: 26, borderRadius: radius.sm,
    backgroundColor: colors.greenDim,
    alignItems: 'center', justifyContent: 'center',
  },
  sectionTitle: { flex: 1, fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  sectionCost: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  sectionLabel: {
    fontSize: fonts.size.xs, fontWeight: fonts.weight.semibold,
    color: colors.textMuted, letterSpacing: 1, textTransform: 'uppercase',
  },
  subNote: { fontSize: fonts.size.xs, color: colors.textMuted },

  modelRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 2 },
  modelDot: { width: 6, height: 6, borderRadius: 3 },
  modelInfo: { flex: 1 },
  modelName: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.medium },
  modelAgent: { fontSize: fonts.size.xs, color: colors.textMuted },
  modelStats: { alignItems: 'flex-end', gap: 2 },
  modelCost: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.semibold },
  modelTokens: { fontSize: fonts.size.xs, color: colors.textMuted },

  codeRow: { gap: spacing.sm },
  codeStats: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  codeStat: { flex: 1, alignItems: 'center', gap: 2 },
  codeStatVal: { fontSize: fonts.size.xl, fontWeight: fonts.weight.bold, color: colors.text },
  codeStatLabel: { fontSize: fonts.size.xs, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  codeStatDivider: { width: 1, height: 28, backgroundColor: colors.border },

  freeBadge: {
    paddingHorizontal: spacing.sm, paddingVertical: 3,
    borderRadius: radius.full, backgroundColor: colors.greenDim,
    borderWidth: 1, borderColor: colors.green,
  },
  freeBadgeText: { fontSize: fonts.size.xs, color: colors.greenAccent, fontWeight: fonts.weight.semibold },

  agentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  agentDot: { width: 8, height: 8, borderRadius: 4 },
  agentName: { width: 72, fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.medium },
  agentBar: { flex: 1 },
  agentCost: { width: 52, textAlign: 'right', fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
})
