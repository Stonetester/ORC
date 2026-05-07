import { useState } from 'react'
import { ScrollView, View, Text, TouchableOpacity, TextInput, Modal, Alert, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp, Task } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

const columns = [
  { id: 'not-started', label: 'Backlog'  },
  { id: 'next-up',     label: 'Next Up'  },
  { id: 'in-progress', label: 'Active'   },
  { id: 'done',        label: 'Done'     },
  { id: 'blocked',     label: 'Blocked'  },
] as const
type ColId = typeof columns[number]['id']

export function BoardScreen() {
  const { tasks, agents, addTask } = useApp()
  const [activeCol, setActiveCol] = useState<ColId>('next-up')
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [showModal, setShowModal] = useState(false)

  // Modal state
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedAgent, setSelectedAgent] = useState(agents[0]?.name.toLowerCase() || '')
  const [pinned, setPinned] = useState(false)

  const colTasks = tasks.filter(t => t.column === activeCol)
  const pinnedTasks = colTasks.filter(t => t.pinned)
  const byAgent = colTasks.filter(t => !t.pinned).reduce((acc, t) => {
    const g = t.agentTag || 'other'
    acc[g] = [...(acc[g] || []), t]
    return acc
  }, {} as Record<string, Task[]>)

  const toggleCollapse = (g: string) =>
    setCollapsed(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g])

  const handleAdd = () => {
    if (!title.trim()) return
    addTask({
      title: title.trim(),
      subtitle: notes.trim() || undefined,
      column: activeCol,
      tags: selectedAgent ? [selectedAgent] : [],
      pinned,
      completed: false,
      agentTag: selectedAgent || undefined,
    })
    setTitle(''); setNotes(''); setPinned(false)
    setShowModal(false)
  }

  return (
    <View style={styles.root}>
      <TopBar title="Warboard" rightElement={<Text style={styles.projectLabel}>ORC</Text>} />

      {/* Column tabs — plain text, no background */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScroll} contentContainerStyle={styles.tabContent}>
        {columns.map(col => {
          const active = activeCol === col.id
          return (
            <TouchableOpacity
              key={col.id}
              onPress={() => setActiveCol(col.id)}
              style={styles.tab}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{col.label}</Text>
              {active && <View style={styles.tabUnderline} />}
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {pinnedTasks.length > 0 && (
          <Group
            label="Pinned"
            count={pinnedTasks.length}
            tasks={pinnedTasks}
            collapsed={collapsed.includes('pinned')}
            onToggle={() => toggleCollapse('pinned')}
            isPinned
          />
        )}
        {Object.entries(byAgent).map(([agent, agentTasks]) => (
          <Group
            key={agent}
            label={agent.charAt(0).toUpperCase() + agent.slice(1)}
            count={agentTasks.length}
            tasks={agentTasks}
            collapsed={collapsed.includes(agent)}
            onToggle={() => toggleCollapse(agent)}
          />
        ))}
        {colTasks.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No orders in {columns.find(c => c.id === activeCol)?.label}</Text>
          </View>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)} activeOpacity={0.85}>
        <Feather name="plus" size={24} color={colors.text} />
      </TouchableOpacity>

      {/* Add Task Modal — clean dialog matching screenshot */}
      <Modal visible={showModal} transparent animationType="fade" onRequestClose={() => setShowModal(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Task</Text>
              <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={8}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Title input */}
            <TextInput
              style={styles.titleInput}
              placeholder="Task title"
              placeholderTextColor={colors.textMuted}
              value={title}
              onChangeText={setTitle}
              autoFocus
            />

            {/* Notes input */}
            <TextInput
              style={styles.notesInput}
              placeholder="Notes (optional)"
              placeholderTextColor={colors.textDim}
              value={notes}
              onChangeText={setNotes}
            />

            {/* Assign to agent */}
            <View style={styles.assignRow}>
              <Text style={styles.assignLabel}>Assign to agent</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.agentChips}>
                {agents.map(a => {
                  const sel = selectedAgent === a.name.toLowerCase()
                  return (
                    <TouchableOpacity
                      key={a.id}
                      style={[styles.agentChip, sel && styles.agentChipSel]}
                      onPress={() => setSelectedAgent(sel ? '' : a.name.toLowerCase())}
                    >
                      <Text style={[styles.agentChipText, sel && styles.agentChipTextSel]}>{a.name}</Text>
                    </TouchableOpacity>
                  )
                })}
              </ScrollView>
            </View>

            {/* Column display */}
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Column</Text>
              <Text style={styles.metaValue}>{columns.find(c => c.id === activeCol)?.label}</Text>
            </View>

            {/* Pin */}
            <TouchableOpacity style={styles.pinRow} onPress={() => setPinned(p => !p)}>
              <Feather name="bookmark" size={14} color={pinned ? colors.ember : colors.textMuted} />
              <Text style={[styles.pinLabel, pinned && { color: colors.ember }]}>Pin this task</Text>
            </TouchableOpacity>

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addBtn, !title.trim() && styles.addBtnDisabled]}
                onPress={handleAdd}
                disabled={!title.trim()}
              >
                <Text style={styles.addBtnText}>Add Task</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  )
}

function Group({ label, count, tasks, collapsed, onToggle, isPinned }: {
  label: string; count: number; tasks: Task[]
  collapsed: boolean; onToggle: () => void; isPinned?: boolean
}) {
  return (
    <View style={gs.group}>
      <TouchableOpacity style={gs.header} onPress={onToggle} activeOpacity={0.7}>
        <Feather name={collapsed ? 'chevron-right' : 'chevron-down'} size={14} color={colors.textMuted} />
        {isPinned && <Feather name="bookmark" size={13} color={colors.ember} />}
        <Text style={gs.label}>{label}</Text>
        <Text style={gs.count}>{count}</Text>
      </TouchableOpacity>
      {!collapsed && (
        <View style={gs.items}>
          {tasks.map(t => <TaskCard key={t.id} task={t} />)}
        </View>
      )}
    </View>
  )
}

function TaskCard({ task }: { task: Task }) {
  const [checked, setChecked] = useState(task.completed)

  const openMenu = () => {
    Alert.alert(
      task.title,
      undefined,
      [
        { text: 'Move to In Progress', onPress: () => {} },
        { text: 'Move to Done',        onPress: () => {} },
        { text: 'Pin / Unpin',         onPress: () => {} },
        { text: 'Delete Task',         style: 'destructive', onPress: () => {} },
        { text: 'Cancel',              style: 'cancel' },
      ]
    )
  }

  return (
    <View style={[gs.card, task.pinned && gs.cardPinned]}>
      <TouchableOpacity
        style={[gs.checkbox, checked && gs.checkboxDone]}
        onPress={() => setChecked(p => !p)}
      >
        {checked && <Feather name="check" size={11} color={colors.bg} />}
      </TouchableOpacity>
      <View style={gs.body}>
        <Text style={[gs.cardTitle, checked && gs.cardTitleDone]} numberOfLines={2}>{task.title}</Text>
        {task.subtitle && <Text style={gs.cardSub}>{task.subtitle}</Text>}
        {task.tags.length > 0 && (
          <View style={gs.tagRow}>
            {task.tags.map(tag => (
              <View key={tag} style={gs.tag}>
                <Text style={gs.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <TouchableOpacity hitSlop={8} onPress={openMenu}>
        <Feather name="more-horizontal" size={16} color={colors.textDim} />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  projectLabel: { fontSize: fonts.size.sm, color: colors.textMuted },
  tabScroll: { flexGrow: 0, borderBottomWidth: 1, borderBottomColor: colors.border },
  tabContent: { paddingHorizontal: spacing.lg },
  tab: { paddingHorizontal: spacing.xs + 2, paddingVertical: spacing.sm, marginRight: 2 },
  tabText: { fontSize: fonts.size.xs + 1, color: colors.textMuted, fontWeight: fonts.weight.medium },
  tabTextActive: { color: colors.text },
  tabUnderline: { height: 2, backgroundColor: colors.greenAccent, borderRadius: 1, marginTop: 4 },
  scroll: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: 120, gap: spacing.xs },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: fonts.size.sm, color: colors.textMuted },
  fab: {
    position: 'absolute', bottom: 90, right: spacing.lg,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.greenAccent,
    shadowColor: colors.greenAccent, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.bgCard,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: fonts.size.lg, fontWeight: fonts.weight.semibold, color: colors.text },
  titleInput: {
    fontSize: fonts.size.base,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.greenAccent,
    borderRadius: radius.md,
    padding: spacing.md,
    backgroundColor: colors.bgMuted,
  },
  notesInput: {
    fontSize: fonts.size.sm,
    color: colors.textMuted,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  assignRow: { gap: spacing.xs },
  assignLabel: { fontSize: fonts.size.xs, color: colors.textMuted },
  agentChips: { flexDirection: 'row', gap: spacing.xs },
  agentChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  agentChipSel: { backgroundColor: colors.green, borderColor: colors.greenAccent },
  agentChipText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  agentChipTextSel: { color: colors.text },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaLabel: { fontSize: fonts.size.sm, color: colors.textMuted },
  metaValue: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.medium },
  pinRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pinLabel: { fontSize: fonts.size.sm, color: colors.textMuted },
  modalActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  cancelBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.md,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border,
  },
  cancelText: { fontSize: fonts.size.base, color: colors.textMuted, fontWeight: fonts.weight.medium },
  addBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.md,
    borderRadius: radius.lg, backgroundColor: colors.green,
    borderWidth: 1, borderColor: colors.greenAccent,
  },
  addBtnDisabled: { opacity: 0.35 },
  addBtnText: { fontSize: fonts.size.base, color: colors.text, fontWeight: fonts.weight.semibold },
})

const gs = StyleSheet.create({
  group: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xs },
  label: { flex: 1, fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  count: { fontSize: fonts.size.xs, color: colors.textDim },
  items: { gap: spacing.xs, paddingLeft: spacing.md },
  card: {
    flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm,
    padding: spacing.md, borderRadius: radius.lg,
    backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.border,
  },
  cardPinned: { borderLeftColor: colors.ember, borderLeftWidth: 2 },
  checkbox: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 1.5,
    borderColor: colors.textDim, alignItems: 'center', justifyContent: 'center', marginTop: 1,
  },
  checkboxDone: { backgroundColor: colors.greenAccent, borderColor: colors.greenAccent },
  body: { flex: 1, gap: 3 },
  cardTitle: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.text, lineHeight: 20 },
  cardTitleDone: { textDecorationLine: 'line-through', color: colors.textDim },
  cardSub: { fontSize: fonts.size.xs, color: colors.textMuted },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: 2 },
  tag: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.greenDim },
  tagText: { fontSize: 10, color: colors.greenAccent, fontWeight: fonts.weight.medium },
})
