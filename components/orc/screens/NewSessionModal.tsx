import { useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, ScrollView, Modal, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { colors, fonts, spacing, radius } from '@/lib/theme'

interface ModelOption {
  id: string
  label: string
  provider: 'local' | 'claude' | 'codex'
  desc: string
  cost?: string
}

const MODEL_OPTIONS: ModelOption[] = [
  { id: 'qwen3:8b',          label: 'Qwen3 8B',          provider: 'local',  desc: 'Fast local inference'      },
  { id: 'llama3.2:3b',       label: 'Llama 3.2 3B',      provider: 'local',  desc: 'Small, quick local model'  },
  { id: 'deepseek-r1:8b',    label: 'DeepSeek R1 8B',    provider: 'local',  desc: 'Strong local reasoning'    },
  { id: 'claude-3.5-sonnet', label: 'Claude 3.5 Sonnet', provider: 'claude', desc: 'Best reasoning',  cost: '$0.003/1k' },
  { id: 'claude-3-opus',     label: 'Claude 3 Opus',     provider: 'claude', desc: 'Max capability',  cost: '$0.015/1k' },
]

const providerColor: Record<string, string> = {
  local:  colors.greenAccent,
  claude: '#c4822d',
  codex:  '#4e7a9e',
}

interface Props {
  visible: boolean
  onClose: () => void
}

export function NewSessionModal({ visible, onClose }: Props) {
  const { agents, server, setCurrentScreen } = useApp()
  const [selectedAgent, setSelectedAgent] = useState(agents[0]?.id || '')
  const [selectedModel, setSelectedModel] = useState('qwen3:8b')
  const [showModelPicker, setShowModelPicker] = useState(false)
  const [context, setContext] = useState('')
  const [showContext, setShowContext] = useState(false)
  const [cloudFallback, setCloudFallback] = useState(true)

  const currentModel = MODEL_OPTIONS.find(m => m.id === selectedModel)

  const handleStart = () => {
    onClose()
    setCurrentScreen('session-detail')
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.dismiss} onPress={onClose} />
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>New Session</Text>
            <TouchableOpacity onPress={onClose} hitSlop={8}>
              <Feather name="x" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Select Agent */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Agent</Text>
              <View style={styles.chipRow}>
                {agents.map(a => {
                  const sel = selectedAgent === a.id
                  return (
                    <TouchableOpacity
                      key={a.id}
                      style={[styles.chip, sel && styles.chipSel]}
                      onPress={() => setSelectedAgent(a.id)}
                    >
                      <Text style={[styles.chipText, sel && styles.chipTextSel]}>{a.name}</Text>
                    </TouchableOpacity>
                  )
                })}
              </View>
            </View>

            {/* Primary Model */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Primary Model</Text>
              <TouchableOpacity
                style={styles.modelSelector}
                onPress={() => setShowModelPicker(p => !p)}
              >
                <View style={[styles.providerBadge, { backgroundColor: providerColor[currentModel?.provider || 'local'] + '28' }]}>
                  <Feather
                    name={currentModel?.provider === 'local' ? 'server' : 'zap'}
                    size={11}
                    color={providerColor[currentModel?.provider || 'local']}
                  />
                  <Text style={[styles.providerText, { color: providerColor[currentModel?.provider || 'local'] }]}>
                    {currentModel?.provider}
                  </Text>
                </View>
                <Text style={styles.modelName}>{currentModel?.label}</Text>
                <Text style={styles.modelCost}>{currentModel?.cost || 'Free'}</Text>
                <Feather name={showModelPicker ? 'chevron-up' : 'chevron-down'} size={15} color={colors.textMuted} />
              </TouchableOpacity>

              {showModelPicker && (
                <View style={styles.modelDropdown}>
                  {MODEL_OPTIONS.map(m => (
                    <TouchableOpacity
                      key={m.id}
                      style={[styles.modelOption, selectedModel === m.id && styles.modelOptionSel]}
                      onPress={() => { setSelectedModel(m.id); setShowModelPicker(false) }}
                    >
                      <View style={[styles.providerBadge, { backgroundColor: providerColor[m.provider] + '20' }]}>
                        <Feather name={m.provider === 'local' ? 'server' : 'zap'} size={10} color={providerColor[m.provider]} />
                        <Text style={[styles.providerText, { color: providerColor[m.provider] }]}>{m.provider}</Text>
                      </View>
                      <View style={styles.modelOptionInfo}>
                        <Text style={styles.modelOptionName}>{m.label}</Text>
                        <Text style={styles.modelOptionDesc}>{m.desc}</Text>
                      </View>
                      <Text style={styles.modelOptionCost}>{m.cost || 'Free'}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Outsource to Cloud toggle */}
            <View style={styles.section}>
              <View style={[styles.toggleRow, cloudFallback && styles.toggleRowOn]}>
                <Feather name="cloud" size={16} color={cloudFallback ? colors.greenAccent : colors.textMuted} />
                <View style={styles.toggleInfo}>
                  <Text style={[styles.toggleLabel, cloudFallback && { color: colors.text }]}>Outsource to Cloud</Text>
                  <Text style={styles.toggleDesc}>When enabled, complex tasks will be outsourced to Claude or Codex for better results. Token costs apply.</Text>
                </View>
                <TouchableOpacity
                  style={[styles.toggle, cloudFallback && styles.toggleOn]}
                  onPress={() => setCloudFallback(p => !p)}
                  hitSlop={8}
                >
                  <View style={[styles.toggleThumb, cloudFallback && styles.toggleThumbOn]} />
                </TouchableOpacity>
              </View>
              {cloudFallback && (
                <View style={styles.cloudBadgeRow}>
                  <View style={[styles.cloudBadge, { backgroundColor: '#c4822d22' }]}>
                    <Feather name="zap" size={11} color="#c4822d" />
                    <Text style={[styles.cloudBadgeText, { color: '#c4822d' }]}>Claude</Text>
                  </View>
                  <View style={styles.cloudBadgeDetail}>
                    <Text style={styles.cloudBadgeDetailText}>Complex reasoning</Text>
                  </View>
                  <View style={[styles.cloudBadge, { backgroundColor: '#4e7a9e22' }]}>
                    <Feather name="code" size={11} color="#4e7a9e" />
                    <Text style={[styles.cloudBadgeText, { color: '#4e7a9e' }]}>Codex</Text>
                  </View>
                  <View style={styles.cloudBadgeDetail}>
                    <Text style={styles.cloudBadgeDetailText}>Code completion</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Server */}
            <View style={styles.serverRow}>
              <Feather name="server" size={14} color={colors.greenAccent} />
              <Text style={styles.serverText}>
                Connected to <Text style={styles.serverName}>{server.name || 'Mongol'}</Text>
              </Text>
            </View>

            {/* Context */}
            {showContext ? (
              <TextInput
                style={styles.contextInput}
                value={context}
                onChangeText={setContext}
                placeholder="Add context for this session..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
              />
            ) : (
              <TouchableOpacity onPress={() => setShowContext(true)}>
                <Text style={styles.addContext}>+ Add context...</Text>
              </TouchableOpacity>
            )}
          </ScrollView>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
              <Text style={styles.startBtnText}>Start Session</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.65)', padding: spacing.lg },
  dismiss: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sheet: {
    width: '100%',
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  headerTitle: { fontSize: fonts.size.lg, fontWeight: fonts.weight.semibold, color: colors.text },
  content: { padding: spacing.lg, gap: spacing.lg },
  section: { gap: spacing.sm },
  sectionLabel: {
    fontSize: fonts.size.xs, color: colors.textMuted,
    textTransform: 'uppercase', letterSpacing: 0.8, fontWeight: fonts.weight.medium,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2,
    borderRadius: radius.full, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgMuted,
  },
  chipSel: { borderColor: colors.greenAccent, backgroundColor: colors.greenDim },
  chipText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  chipTextSel: { color: colors.greenAccent },
  modelSelector: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.bgMuted, borderWidth: 1, borderColor: colors.border,
  },
  providerBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.full,
  },
  providerText: { fontSize: 10, fontWeight: fonts.weight.semibold },
  modelName: { flex: 1, fontSize: fonts.size.sm, color: colors.text, fontFamily: 'monospace' },
  modelCost: { fontSize: fonts.size.xs, color: colors.textMuted },
  modelDropdown: {
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bg, overflow: 'hidden',
  },
  modelOption: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  modelOptionSel: { backgroundColor: colors.greenDim + '40' },
  modelOptionInfo: { flex: 1 },
  modelOptionName: { fontSize: fonts.size.sm, color: colors.text, fontFamily: 'monospace', fontWeight: fonts.weight.medium },
  modelOptionDesc: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 2 },
  modelOptionCost: { fontSize: fonts.size.xs, color: colors.textMuted },
  toggleRow: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md,
    padding: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.bgMuted, borderWidth: 1, borderColor: colors.border,
  },
  toggleRowOn: { borderColor: colors.green, backgroundColor: colors.greenDim + '20' },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.textMuted },
  toggleDesc: { fontSize: fonts.size.xs, color: colors.textDim, marginTop: 3, lineHeight: 17 },
  toggle: {
    width: 44, height: 24, borderRadius: 12,
    backgroundColor: colors.bgMuted, borderWidth: 1, borderColor: colors.border,
    justifyContent: 'center', paddingHorizontal: 3, marginTop: 2,
  },
  toggleOn: { backgroundColor: colors.green, borderColor: colors.greenAccent },
  toggleThumb: { width: 18, height: 18, borderRadius: 9, backgroundColor: colors.textMuted },
  toggleThumbOn: { backgroundColor: colors.text, alignSelf: 'flex-end' },
  cloudBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  cloudBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.full,
  },
  cloudBadgeText: { fontSize: fonts.size.xs, fontWeight: fonts.weight.semibold },
  cloudBadgeDetail: { flex: 1 },
  cloudBadgeDetailText: { fontSize: fonts.size.xs, color: colors.textMuted },
  serverRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  serverText: { fontSize: fonts.size.sm, color: colors.textMuted },
  serverName: { color: colors.text, fontWeight: fonts.weight.medium },
  contextInput: {
    backgroundColor: colors.bgMuted, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg, padding: spacing.md,
    color: colors.text, fontSize: fonts.size.sm, minHeight: 80,
  },
  addContext: { fontSize: fonts.size.sm, color: colors.greenAccent, fontWeight: fonts.weight.medium },
  actions: {
    flexDirection: 'row', gap: spacing.sm,
    padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border,
  },
  cancelBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.md,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
  },
  cancelBtnText: { fontSize: fonts.size.base, color: colors.textMuted, fontWeight: fonts.weight.medium },
  startBtn: {
    flex: 2, alignItems: 'center', paddingVertical: spacing.md,
    borderRadius: radius.lg, backgroundColor: colors.green,
    borderWidth: 1, borderColor: colors.greenAccent,
  },
  startBtnText: { fontSize: fonts.size.base, color: colors.text, fontWeight: fonts.weight.semibold },
})
