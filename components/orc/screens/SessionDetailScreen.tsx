import { useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Modal, Image } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { StatusDot } from '../StatusDot'
import { colors, fonts, spacing, radius } from '@/lib/theme'

type TaskStatus = 'pending' | 'needs-approval' | 'review-plan' | 'completed' | 'screenshot'

interface CodeFile {
  name: string
  path: string
  code: string
  added?: number
  removed?: number
}

interface ScreenshotArtifact {
  label: string
  caption: string
  // In a real app this would be a URI; we use a placeholder color block
  placeholder: string
}

interface SessionTask {
  id: string
  title: string
  description: string
  status: TaskStatus
  timestamp: string
  output?: string
  codeFile?: CodeFile
  screenshot?: ScreenshotArtifact
}

const mockTasks: SessionTask[] = [
  {
    id: '1',
    title: 'Analysing codebase structure',
    description: 'Scanning project files and dependencies',
    status: 'completed',
    timestamp: '2:34 PM',
  },
  {
    id: '2',
    title: 'Identified refactoring targets',
    description: 'Found 3 files that need updates: auth.ts, middleware.ts, utils.ts',
    status: 'completed',
    timestamp: '2:35 PM',
    output: 'Files identified:\n- src/auth.ts (47 lines)\n- src/middleware.ts (23 lines)\n- src/utils.ts (12 lines)',
  },
  {
    id: '3',
    title: 'Review Plan',
    description: 'Proposed changes to auth module structure',
    status: 'review-plan',
    timestamp: '2:36 PM',
    codeFile: {
      name: 'auth.ts',
      path: '/src/auth.ts',
      code: `import { createClient } from '@supabase/supabase-js'\nexport interface AuthConfig { url: string; key: string }\ncreateClient(config.url, config.key)`,
      added: 8,
      removed: 0,
    },
  },
  {
    id: '4',
    title: 'Write to auth.ts',
    description: 'Update authentication flow with new token handling',
    status: 'needs-approval',
    timestamp: '2:37 PM',
    codeFile: {
      name: 'auth.ts',
      path: '/src/auth.ts',
      code: `export async function refreshToken(client: AuthClient) {\n  const { data, error } = await client.auth.refreshSession()\n  if (error) throw new Error('Token refresh failed:', error)\n  return data.session\n}`,
      added: 12,
      removed: 3,
    },
  },
  {
    id: '5',
    title: 'Screenshot captured',
    description: 'Captured current state of dashboard',
    status: 'screenshot',
    timestamp: '2:38 PM',
    screenshot: {
      label: 'Dashboard screenshot',
      caption: 'Captured current state of dashboard',
      placeholder: '#1a2a1a',
    },
  },
]

const projectFiles = [
  { name: 'src/', type: 'folder', children: [
    { name: 'auth.ts',       type: 'file', ext: 'ts'   },
    { name: 'dashboard.ts',  type: 'file', ext: 'ts'   },
    { name: 'sidebar.tsx',   type: 'file', ext: 'tsx'  },
  ]},
  { name: 'lib/', type: 'folder', children: [
    { name: 'utils.ts', type: 'file', ext: 'ts' },
    { name: 'api.ts',   type: 'file', ext: 'ts' },
  ]},
  { name: 'public/',     type: 'folder', children: [
    { name: 'logo.png',      type: 'file', ext: 'png'  },
    { name: 'screenshot.jpg',type: 'file', ext: 'jpg'  },
  ]},
  { name: 'app.tsx',        type: 'file', ext: 'tsx'  },
  { name: 'index.tsx',      type: 'file', ext: 'tsx'  },
  { name: 'package.json',   type: 'file', ext: 'json' },
  { name: 'tsconfig.json',  type: 'file', ext: 'json' },
]

export function SessionDetailScreen() {
  const { setCurrentScreen, activeSessionAgentName, server } = useApp()
  const [tasks] = useState<SessionTask[]>(mockTasks)
  const [message, setMessage] = useState('')
  const [showFiles, setShowFiles] = useState(false)
  const [expandedOutputs, setExpandedOutputs] = useState<string[]>([])
  const [viewingCode, setViewingCode] = useState<CodeFile | null>(null)
  const [viewingScreenshot, setViewingScreenshot] = useState<ScreenshotArtifact | null>(null)
  const [expandedFolders, setExpandedFolders] = useState<string[]>(['src/'])

  const toggleOutput = (id: string) =>
    setExpandedOutputs(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const toggleFolder = (name: string) =>
    setExpandedFolders(p => p.includes(name) ? p.filter(x => x !== name) : [...p, name])

  return (
    <View style={styles.root}>
      <TopBar
        title={activeSessionAgentName || 'Session'}
        showBack
        onBack={() => setCurrentScreen('sessions')}
        rightElement={
          <View style={styles.topRight}>
            <TouchableOpacity onPress={() => setShowFiles(p => !p)} hitSlop={8}>
              <Feather name="sidebar" size={18} color={showFiles ? colors.greenAccent : colors.textMuted} />
            </TouchableOpacity>
            <View style={styles.runningBadge}>
              <StatusDot status="active" size="sm" />
              <Text style={styles.runningText}>Running</Text>
            </View>
          </View>
        }
      />

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statChip}>
          <Text style={styles.statText}>{server.currentModel || 'qwen3:8b'}</Text>
        </View>
        <Text style={styles.statDot}>·</Text>
        <Text style={styles.statText}>35 tok/s</Text>
        <Text style={styles.statDot}>·</Text>
        <Text style={styles.statText}>{server.name}</Text>
      </View>

      <View style={styles.body}>
        {/* File panel */}
        {showFiles && (
          <View style={styles.filePanel}>
            <View style={styles.filePanelHeader}>
              <Text style={styles.filePanelTitle}>Files</Text>
              <TouchableOpacity onPress={() => setShowFiles(false)} hitSlop={8}>
                <Feather name="x" size={16} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.fileTree}>
              {projectFiles.map(f => (
                <FileNode key={f.name} node={f as any} depth={0} expanded={expandedFolders} onToggle={toggleFolder} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Task feed */}
        <ScrollView style={styles.feed} contentContainerStyle={styles.feedContent}>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              expanded={expandedOutputs.includes(task.id)}
              onToggleOutput={() => toggleOutput(task.id)}
              onViewCode={() => setViewingCode(task.codeFile || null)}
              onViewScreenshot={() => task.screenshot && setViewingScreenshot(task.screenshot)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TouchableOpacity style={styles.inputAction} onPress={() => setShowFiles(p => !p)}>
          <Feather name="folder" size={18} color={colors.textMuted} />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={message}
          onChangeText={setMessage}
          placeholder="What should be changed..."
          placeholderTextColor={colors.textMuted}
          multiline
        />
        <TouchableOpacity style={styles.inputAction}>
          <Feather name="mic" size={18} color={colors.textMuted} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.sendBtn, !message.trim() && styles.sendBtnDisabled]} disabled={!message.trim()}>
          <Feather name="send" size={16} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Code viewer modal */}
      <Modal visible={!!viewingCode} transparent animationType="slide" onRequestClose={() => setViewingCode(null)}>
        <View style={styles.codeModalOverlay}>
          <TouchableOpacity style={styles.codeModalDismiss} onPress={() => setViewingCode(null)} />
          <View style={styles.codeModal}>
            <View style={styles.codeModalHeader}>
              <Feather name="file-text" size={14} color={colors.greenAccent} />
              <Text style={styles.codeModalName}>{viewingCode?.name}</Text>
              <Text style={styles.codeModalPath}>{viewingCode?.path}</Text>
              {viewingCode?.added !== undefined && <Text style={styles.diffAdded}>+{viewingCode.added}</Text>}
              {viewingCode?.removed !== undefined && viewingCode.removed > 0 && <Text style={styles.diffRemoved}>-{viewingCode.removed}</Text>}
              <TouchableOpacity onPress={() => setViewingCode(null)} style={styles.codeClose} hitSlop={8}>
                <Feather name="x" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.codeScroll} horizontal>
              <ScrollView>
                <Text style={styles.codeText}>{viewingCode?.code}</Text>
              </ScrollView>
            </ScrollView>
            <View style={styles.codeActions}>
              <TouchableOpacity style={styles.rejectBtn} onPress={() => setViewingCode(null)}>
                <Text style={styles.rejectBtnText}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.alwaysBtn} onPress={() => setViewingCode(null)}>
                <Text style={styles.alwaysBtnText}>Always</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.approveBtn} onPress={() => setViewingCode(null)}>
                <Text style={styles.approveBtnText}>Approve</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Screenshot viewer modal */}
      <Modal visible={!!viewingScreenshot} transparent animationType="slide" onRequestClose={() => setViewingScreenshot(null)}>
        <View style={styles.ssModalOverlay}>
          <TouchableOpacity style={styles.codeModalDismiss} onPress={() => setViewingScreenshot(null)} />
          <View style={styles.ssModal}>
            {/* Header */}
            <View style={styles.ssModalHeader}>
              <Text style={styles.ssModalTitle}>{viewingScreenshot?.label}</Text>
              <View style={styles.ssModalTools}>
                <TouchableOpacity hitSlop={8}><Text style={styles.ssZoom}>100%</Text></TouchableOpacity>
                <TouchableOpacity hitSlop={8}><Feather name="grid" size={15} color={colors.textMuted} /></TouchableOpacity>
                <TouchableOpacity hitSlop={8}><Feather name="copy" size={15} color={colors.textMuted} /></TouchableOpacity>
                <TouchableOpacity hitSlop={8}><Feather name="maximize-2" size={15} color={colors.textMuted} /></TouchableOpacity>
                <TouchableOpacity hitSlop={8} onPress={() => setViewingScreenshot(null)}>
                  <Feather name="x" size={17} color={colors.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Image placeholder — dark chart-like graphic */}
            <View style={styles.ssImageArea}>
              <View style={styles.ssImagePlaceholder}>
                {/* Fake chart bars to simulate dashboard screenshot */}
                <View style={styles.ssChartHeader}>
                  <Text style={styles.ssChartTitle}>USERS: LAST 7 DAYS</Text>
                  <Text style={styles.ssChartSub}>USING MEDIAN ▼</Text>
                </View>
                <View style={styles.ssChartBars}>
                  {[30, 55, 40, 80, 65, 90, 70, 45, 85, 60, 75, 50].map((h, i) => (
                    <View key={i} style={[styles.ssBar, { height: h * 0.9, backgroundColor: i % 3 === 0 ? colors.greenAccent + 'cc' : colors.green + 'aa' }]} />
                  ))}
                </View>
                <View style={styles.ssChartStats}>
                  {['0.7x', '2.7/ms', '40.8%', '479k', '17min', '2/s'].map(v => (
                    <Text key={v} style={styles.ssChartStat}>{v}</Text>
                  ))}
                </View>
              </View>
            </View>

            {/* Footer actions */}
            <View style={styles.ssModalFooter}>
              <TouchableOpacity style={styles.ssFooterBtn}>
                <Feather name="edit-2" size={14} color={colors.textMuted} />
                <Text style={styles.ssFooterBtnText}>Add Markup</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.ssFooterBtn}>
                <Feather name="download" size={14} color={colors.textMuted} />
                <Text style={styles.ssFooterBtnText}>Download</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  )
}

function FileNode({ node, depth, expanded, onToggle }: any) {
  const isFolder = node.type === 'folder'
  const isExpanded = expanded.includes(node.name)

  return (
    <View>
      <TouchableOpacity
        style={[styles.fileRow, { paddingLeft: spacing.sm + depth * 14 }]}
        onPress={() => isFolder && onToggle(node.name)}
      >
        <Feather name={isFolder ? 'folder' : 'file-text'} size={13} color={isFolder ? colors.ember : colors.textMuted} />
        <Text style={[styles.fileName, isFolder && styles.folderName]}>{node.name}</Text>
        {isFolder && <Feather name={isExpanded ? 'chevron-down' : 'chevron-right'} size={11} color={colors.textDim} />}
      </TouchableOpacity>
      {isFolder && isExpanded && node.children?.map((child: any) => (
        <FileNode key={child.name} node={child} depth={depth + 1} expanded={expanded} onToggle={onToggle} />
      ))}
    </View>
  )
}

function TaskCard({ task, expanded, onToggleOutput, onViewCode, onViewScreenshot }: {
  task: SessionTask
  expanded: boolean
  onToggleOutput: () => void
  onViewCode: () => void
  onViewScreenshot: () => void
}) {
  const needsApproval = task.status === 'needs-approval'
  const reviewPlan    = task.status === 'review-plan'
  const completed     = task.status === 'completed'
  const isScreenshot  = task.status === 'screenshot'

  return (
    <View style={[
      styles.taskCard,
      needsApproval && styles.taskCardActive,
      completed && styles.taskCardDone,
    ]}>
      {needsApproval && <View style={styles.taskAccentBar} />}
      <View style={styles.taskInner}>
        {/* Header */}
        <View style={styles.taskHeader}>
          <View style={styles.taskLeft}>
            {needsApproval && <Feather name="alert-circle" size={14} color={colors.greenAccent} />}
            {completed     && <Feather name="check-circle" size={14} color={colors.statusActive} />}
            {isScreenshot  && <Feather name="camera"       size={14} color={colors.textMuted} />}
            {(reviewPlan || task.status === 'pending') && <Feather name="clock" size={14} color={colors.textMuted} />}
            <Text style={[styles.taskTitle, completed && styles.taskTitleDone]}>{task.title}</Text>
          </View>
          <Text style={styles.taskTime}>{task.timestamp}</Text>
        </View>

        <Text style={styles.taskDesc}>{task.description}</Text>

        {/* Screenshot preview card */}
        {isScreenshot && task.screenshot && (
          <TouchableOpacity style={styles.ssPreview} onPress={onViewScreenshot} activeOpacity={0.85}>
            <View style={styles.ssPreviewHeader}>
              <Feather name="image" size={13} color={colors.textMuted} />
              <Text style={styles.ssPreviewName}>{task.screenshot.label}</Text>
            </View>
            {/* Mini chart placeholder */}
            <View style={styles.ssPreviewBody}>
              <View style={styles.ssPreviewBars}>
                {[25, 50, 35, 70, 55, 80, 60].map((h, i) => (
                  <View key={i} style={[styles.ssPreviewBar, { height: h * 0.5, backgroundColor: i % 2 === 0 ? colors.greenAccent + 'bb' : colors.green + '88' }]} />
                ))}
              </View>
              <Text style={styles.ssPreviewHint}>Tap to view</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Code file preview */}
        {task.codeFile && (
          <TouchableOpacity style={styles.codePreview} onPress={onViewCode} activeOpacity={0.8}>
            <View style={styles.codePreviewHeader}>
              <Feather name="file-text" size={13} color={colors.greenAccent} />
              <Text style={styles.codePreviewName}>{task.codeFile.name}</Text>
              <Text style={styles.codePreviewPath}>{task.codeFile.path}</Text>
              {task.codeFile.added !== undefined && <Text style={styles.diffAdded}>+{task.codeFile.added}</Text>}
              {task.codeFile.removed !== undefined && task.codeFile.removed > 0 && <Text style={styles.diffRemoved}>-{task.codeFile.removed}</Text>}
              <Feather name="chevron-right" size={13} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
            </View>
            <Text style={styles.codePreviewBody} numberOfLines={3}>{task.codeFile.code}</Text>
          </TouchableOpacity>
        )}

        {/* Output toggle */}
        {task.output && (
          <>
            <TouchableOpacity style={styles.outputToggle} onPress={onToggleOutput}>
              <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={12} color={colors.textMuted} />
              <Text style={styles.outputToggleText}>{expanded ? 'Hide output' : 'Show output'}</Text>
            </TouchableOpacity>
            {expanded && (
              <View style={styles.outputBox}>
                <Text style={styles.outputText}>{task.output}</Text>
              </View>
            )}
          </>
        )}

        {/* Approval actions */}
        {needsApproval && (
          <View style={styles.taskActions}>
            <TouchableOpacity style={styles.rejectBtn}><Text style={styles.rejectBtnText}>Reject</Text></TouchableOpacity>
            <TouchableOpacity style={styles.alwaysBtn}><Text style={styles.alwaysBtnText}>Always</Text></TouchableOpacity>
            <TouchableOpacity style={styles.approveBtn}><Text style={styles.approveBtnText}>Approve</Text></TouchableOpacity>
          </View>
        )}
        {reviewPlan && (
          <View style={styles.taskActions}>
            <TouchableOpacity style={styles.alwaysBtn}><Text style={styles.alwaysBtnText}>Accept & Clear</Text></TouchableOpacity>
            <TouchableOpacity style={styles.approveBtn}><Text style={styles.approveBtnText}>Accept Plan</Text></TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  runningBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.greenDim,
    borderWidth: 1, borderColor: colors.green,
  },
  runningText: { fontSize: 11, color: colors.greenAccent, fontWeight: fonts.weight.medium },
  statsBar: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  statChip: {
    paddingHorizontal: spacing.sm, paddingVertical: 2,
    borderRadius: radius.sm, backgroundColor: colors.bgMuted,
  },
  statText: { fontSize: fonts.size.xs, color: colors.textMuted, fontFamily: 'monospace' },
  statDot: { fontSize: fonts.size.xs, color: colors.textDim },
  body: { flex: 1, flexDirection: 'row' },
  filePanel: {
    width: 180, backgroundColor: colors.bgCard,
    borderRightWidth: 1, borderRightColor: colors.border,
  },
  filePanelHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  filePanelTitle: {
    fontSize: fonts.size.xs, color: colors.textMuted,
    fontWeight: fonts.weight.semibold, textTransform: 'uppercase', letterSpacing: 0.8,
  },
  fileTree: { flex: 1 },
  fileRow: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingVertical: spacing.xs + 2, paddingRight: spacing.sm,
  },
  fileName: { flex: 1, fontSize: fonts.size.xs, color: colors.textMuted },
  folderName: { color: colors.text, fontWeight: fonts.weight.medium },
  feed: { flex: 1 },
  feedContent: { padding: spacing.lg, paddingBottom: 100, gap: spacing.md },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm,
    padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.bgCard,
  },
  inputAction: { padding: spacing.sm },
  input: {
    flex: 1, backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    color: colors.text, fontSize: fonts.size.sm, maxHeight: 100,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: radius.lg,
    backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { opacity: 0.35 },

  // Task cards
  taskCard: {
    borderRadius: radius.lg, backgroundColor: colors.bgCard,
    borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
  },
  taskCardActive: { borderColor: colors.greenAccent },
  taskCardDone: { opacity: 0.6 },
  taskAccentBar: { height: 2, backgroundColor: colors.greenAccent },
  taskInner: { padding: spacing.md, gap: spacing.sm },
  taskHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  taskLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  taskTitle: { flex: 1, fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold, color: colors.text },
  taskTitleDone: { color: colors.textMuted },
  taskTime: { fontSize: fonts.size.xs, color: colors.textMuted },
  taskDesc: { fontSize: fonts.size.xs, color: colors.textMuted, lineHeight: 18 },

  // Screenshot preview (in feed)
  ssPreview: {
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bgMuted, overflow: 'hidden',
  },
  ssPreviewHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    backgroundColor: colors.bg,
  },
  ssPreviewName: { fontSize: fonts.size.xs, color: colors.text, fontWeight: fonts.weight.medium },
  ssPreviewBody: {
    height: 80, alignItems: 'flex-end', justifyContent: 'flex-end',
    flexDirection: 'row', paddingHorizontal: spacing.sm, paddingBottom: spacing.xs,
    gap: 3,
  },
  ssPreviewBars: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 60 },
  ssPreviewBar: { flex: 1, borderRadius: 2, minWidth: 4 },
  ssPreviewHint: { fontSize: 10, color: colors.textDim, alignSelf: 'center' },

  // Code preview
  codePreview: {
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.bgMuted, overflow: 'hidden',
  },
  codePreviewHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    paddingHorizontal: spacing.sm, paddingVertical: spacing.xs,
    borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bg,
  },
  codePreviewName: { fontSize: fonts.size.xs, color: colors.text, fontFamily: 'monospace', fontWeight: fonts.weight.medium },
  codePreviewPath: { fontSize: 10, color: colors.textMuted, flex: 1 },
  diffAdded: { fontSize: 10, color: colors.statusActive, fontWeight: fonts.weight.bold },
  diffRemoved: { fontSize: 10, color: '#8b3030', fontWeight: fonts.weight.bold },
  codePreviewBody: {
    fontSize: 11, color: colors.textMuted, fontFamily: 'monospace',
    lineHeight: 18, padding: spacing.sm,
  },

  // Output
  outputToggle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  outputToggleText: { fontSize: fonts.size.xs, color: colors.textMuted },
  outputBox: { backgroundColor: colors.bgMuted, borderRadius: radius.md, padding: spacing.sm },
  outputText: { fontSize: 11, color: colors.textMuted, fontFamily: 'monospace', lineHeight: 18 },

  // Action buttons
  taskActions: { flexDirection: 'row', gap: spacing.sm },
  rejectBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.sm,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  rejectBtnText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  alwaysBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.sm,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  alwaysBtnText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
  approveBtn: {
    flex: 1, alignItems: 'center', paddingVertical: spacing.sm,
    borderRadius: radius.md, backgroundColor: colors.green,
    borderWidth: 1, borderColor: colors.greenAccent,
  },
  approveBtnText: { fontSize: fonts.size.sm, color: colors.text, fontWeight: fonts.weight.semibold },

  // Code modal
  codeModalOverlay: { flex: 1, justifyContent: 'flex-end' },
  codeModalDismiss: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  codeModal: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderTopWidth: 1, borderColor: colors.border, maxHeight: '75%',
  },
  codeModalHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
    padding: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  codeModalName: { fontSize: fonts.size.sm, color: colors.text, fontFamily: 'monospace', fontWeight: fonts.weight.semibold },
  codeModalPath: { fontSize: fonts.size.xs, color: colors.textMuted, flex: 1 },
  codeClose: { marginLeft: spacing.sm },
  codeScroll: { padding: spacing.md },
  codeText: { fontSize: 12, color: colors.text, fontFamily: 'monospace', lineHeight: 20 },
  codeActions: {
    flexDirection: 'row', gap: spacing.sm,
    padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.border,
  },

  // Screenshot modal
  ssModalOverlay: { flex: 1, justifyContent: 'flex-end' },
  ssModal: {
    backgroundColor: colors.bgCard,
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderTopWidth: 1, borderColor: colors.border,
    maxHeight: '80%',
  },
  ssModalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  ssModalTitle: { fontSize: fonts.size.sm, fontWeight: fonts.weight.semibold, color: colors.text, flex: 1 },
  ssModalTools: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  ssZoom: { fontSize: fonts.size.xs, color: colors.textMuted, fontFamily: 'monospace' },
  ssImageArea: { padding: spacing.md },
  ssImagePlaceholder: {
    backgroundColor: '#0a120a',
    borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
    padding: spacing.md,
    minHeight: 200,
    justifyContent: 'space-between',
  },
  ssChartHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  ssChartTitle: { fontSize: 10, color: colors.textMuted, fontWeight: fonts.weight.semibold, letterSpacing: 0.5 },
  ssChartSub: { fontSize: 10, color: colors.textDim },
  ssChartBars: {
    flexDirection: 'row', alignItems: 'flex-end', gap: 3,
    height: 100, flex: 1,
  },
  ssBar: { flex: 1, borderRadius: 2, minWidth: 4 },
  ssChartStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
  ssChartStat: { fontSize: 10, color: colors.textMuted, fontFamily: 'monospace' },
  ssModalFooter: {
    flexDirection: 'row',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  ssFooterBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: spacing.md,
  },
  ssFooterBtnText: { fontSize: fonts.size.sm, color: colors.textMuted, fontWeight: fonts.weight.medium },
})
