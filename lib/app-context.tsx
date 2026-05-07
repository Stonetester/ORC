import { createContext, useContext, useState, ReactNode } from 'react'

export type ServerStatus = 'online' | 'waking' | 'offline'
export type OrcStatus = 'active' | 'idle'
export type ConnectionMode = 'local' | 'remote' | null

export interface OrcAgent {
  id: string
  name: string
  role: string
  model: string
  status: OrcStatus
  class: string
}

export interface Session {
  id: string
  title: string
  agentId: string
  agentName: string
  timestamp: Date
  status: 'running' | 'needs-attention' | 'complete'
}

export interface Task {
  id: string
  title: string
  subtitle?: string
  column: 'not-started' | 'next-up' | 'in-progress' | 'done' | 'blocked'
  tags: string[]
  pinned: boolean
  completed: boolean
  agentTag?: string
}

export interface DispatchJob {
  id: string
  command: string
  agentName: string
  status: 'pending' | 'running' | 'complete' | 'failed'
  result?: string
  timestamp: Date
}

export interface ActivityEvent {
  id: string
  agentName: string
  action: string
  detail?: string
  tokens: number
  durationSecs: number
  timestamp: Date
  artifact?: { name: string; type: 'doc' | 'code' | 'data' }
  needsApproval?: boolean
  approvalDiff?: string
}

export interface UsageStat {
  source: 'claude-api' | 'claude-code' | 'local'
  model: string
  tokens: number
  cost: number
  calls: number
  agentName: string
}

export interface ServerConfig {
  name: string
  host: string
  port: number
  mode: ConnectionMode
  ollamaPort: number
  currentModel: string
}

const defaultServer: ServerConfig = {
  name: 'Mongol',
  host: '10.0.0.172',
  port: 18789,
  mode: 'local',
  ollamaPort: 11434,
  currentModel: 'qwen3:8b',
}

const defaultAgents: OrcAgent[] = [
  { id: '1', name: 'Morty',   role: 'General ops',  model: 'qwen3:8b',       status: 'active', class: 'Shaman'    },
  { id: '2', name: 'Toto',    role: 'Task runner',  model: 'llama3.2:3b',    status: 'idle',   class: 'Runner'    },
  { id: '3', name: 'Atlas',   role: 'Vault search', model: 'phi3:mini',      status: 'idle',   class: 'Scout'     },
  { id: '4', name: 'Coin',    role: 'Finance Q&A',  model: 'deepseek-r1:8b', status: 'active', class: 'Treasurer' },
  { id: '5', name: 'Scribble',role: 'Note taker',   model: 'llama3.2:3b',    status: 'idle',   class: 'Scribe'    },
]

const now = new Date()
const defaultSessions: Session[] = [
  { id: '1', title: 'Refactor auth module',       agentId: '1', agentName: 'Morty',   timestamp: new Date(now.getTime() - 10 * 60000),  status: 'running'       },
  { id: '2', title: 'Q2 expense analysis',         agentId: '4', agentName: 'Coin',    timestamp: new Date(now.getTime() - 60 * 60000),  status: 'needs-attention' },
  { id: '3', title: 'Search vault for tax docs',   agentId: '3', agentName: 'Atlas',   timestamp: new Date(now.getTime() - 90 * 60000),  status: 'running'       },
  { id: '4', title: 'Meeting notes cleanup',       agentId: '5', agentName: 'Scribble',timestamp: new Date(now.getTime() - 120 * 60000), status: 'complete'      },
  { id: '5', title: 'Deploy script review',        agentId: '2', agentName: 'Toto',    timestamp: new Date(now.getTime() - 150 * 60000), status: 'running'       },
]

const defaultTasks: Task[] = [
  { id: '1', title: 'Review PR #234',        subtitle: 'Auth module changes', column: 'next-up', tags: ['morty', 'feature'], pinned: true,  completed: false, agentTag: 'morty' },
  { id: '2', title: 'Add dark mode support', subtitle: '',                    column: 'next-up', tags: ['morty', 'feature'], pinned: false, completed: false, agentTag: 'morty' },
  { id: '3', title: 'Fix login timeout',     subtitle: 'Users getting logged out', column: 'in-progress', tags: ['toto', 'bug'], pinned: false, completed: false, agentTag: 'toto' },
  { id: '4', title: 'Update expense categories', column: 'not-started', tags: ['coin'], pinned: false, completed: false, agentTag: 'coin' },
  { id: '5', title: 'Document API endpoints', column: 'done', tags: ['scribble'], pinned: false, completed: true, agentTag: 'scribble' },
]

const defaultActivity: ActivityEvent[] = [
  {
    id: 'a1', agentName: 'Toto', action: 'Analyzed vault structure',
    detail: 'Scanned 374 files across 22 directories',
    tokens: 847, durationSecs: 134, timestamp: new Date(now.getTime() - 8 * 60000),
  },
  {
    id: 'a2', agentName: 'Atlas', action: 'Searched vault for "backup configs"',
    detail: '12 results returned across 5 files',
    tokens: 312, durationSecs: 48, timestamp: new Date(now.getTime() - 9 * 60000),
  },
  {
    id: 'a3', agentName: 'Scribble', action: 'Wrote Gitea Vault Sync Runbook',
    detail: '847 words, 12 steps',
    tokens: 1204, durationSecs: 182,
    timestamp: new Date(now.getTime() - 12 * 60000),
    artifact: { name: 'DRAFT - Gitea Vault Sync Runbook.md', type: 'doc' },
  },
  {
    id: 'a4', agentName: 'Scribble', action: 'Awaiting approval to commit changes',
    detail: 'orchestrator.py — +12 lines / -3 lines',
    tokens: 0, durationSecs: 0,
    timestamp: new Date(now.getTime() - 5 * 60000),
    needsApproval: true,
    approvalDiff: '+ judge_result = judge(command)\n+ if not judge_result.approved:\n+   return "Blocked by judge"\n...\n- # TODO: add safety check',
  },
  {
    id: 'a5', agentName: 'Coin', action: 'Pulled MUNI finance data',
    detail: 'Q2 totals synced, 3 categories over budget',
    tokens: 512, durationSecs: 61, timestamp: new Date(now.getTime() - 90 * 60000),
    artifact: { name: 'Q2 Expense Summary', type: 'data' },
  },
  {
    id: 'a6', agentName: 'Toto', action: 'Ran deploy script for CT 100',
    detail: 'ModoGusto deployed — commit f584546',
    tokens: 423, durationSecs: 94, timestamp: new Date(now.getTime() - 26 * 3600000),
  },
  {
    id: 'a7', agentName: 'Atlas', action: 'Searched vault for "VPN config"',
    detail: '4 results returned',
    tokens: 198, durationSecs: 32, timestamp: new Date(now.getTime() - 28 * 3600000),
  },
]

const defaultUsage: UsageStat[] = [
  { source: 'claude-api', model: 'claude-sonnet-4-6', tokens: 2847000, cost: 3.21, calls: 42, agentName: 'Toto'    },
  { source: 'claude-api', model: 'claude-haiku-4-5',  tokens:  312000, cost: 0.18, calls: 18, agentName: 'Scribble' },
  { source: 'claude-api', model: 'claude-sonnet-4-6', tokens: 1100000, cost: 1.43, calls: 15, agentName: 'Coin'     },
  { source: 'local', model: 'deepseek-r1:8b',         tokens:       0, cost: 0,    calls: 47, agentName: 'Toto'     },
  { source: 'local', model: 'phi3:mini',              tokens:       0, cost: 0,    calls: 12, agentName: 'Atlas'    },
  { source: 'local', model: 'qwen3:8b',               tokens:       0, cost: 0,    calls:  8, agentName: 'Morty'    },
  { source: 'claude-code', model: 'Max subscription', tokens: 180000, cost: 0,    calls: 14, agentName: 'CC Max' },
  { source: 'local',       model: 'codex-mini-latest', tokens: 92000, cost: 1.10, calls: 9,  agentName: 'Toto'    },
]

const defaultJobs: DispatchJob[] = [
  {
    id: '1',
    command: 'Summarize vault notes from this week',
    agentName: 'Scribble',
    status: 'complete',
    result: 'Found 12 notes from this week. Key topics: OpenClaw setup, MUNI finance tracking, vault sync architecture.\nSummary saved to _Wiki/wiki/weekly-digest.md.',
    timestamp: new Date(now.getTime() - 10 * 3600000),
  },
  {
    id: '2',
    command: 'Check Q2 spending vs budget',
    agentName: 'Coin',
    status: 'complete',
    result: 'Q2 total: $4,832. Over budget in: Dining ($+340), Travel ($+120). Under budget: Utilities ($-85). Full report ready.',
    timestamp: new Date(now.getTime() - 15 * 3600000),
  },
  {
    id: '3',
    command: 'Search vault for Proxmox backup configs',
    agentName: 'Atlas',
    status: 'running',
    timestamp: new Date(now.getTime() - 30 * 60000),
  },
  {
    id: '4',
    command: 'Review deploy script for CT 100',
    agentName: 'Toto',
    status: 'failed',
    timestamp: new Date(now.getTime() - 86400000),
  },
]

interface AppContextType {
  server: ServerConfig
  setServer: (config: ServerConfig) => void
  serverStatus: ServerStatus
  setServerStatus: (s: ServerStatus) => void
  onboardingComplete: boolean
  setOnboardingComplete: (v: boolean) => void
  agents: OrcAgent[]
  sessions: Session[]
  tasks: Task[]
  addTask: (task: Omit<Task, 'id'>) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  jobs: DispatchJob[]
  addJob: (job: Omit<DispatchJob, 'id'>) => void
  activity: ActivityEvent[]
  usage: UsageStat[]
  currentScreen: string
  setCurrentScreen: (s: string) => void
  selectedAgentId: string | null
  setSelectedAgentId: (id: string | null) => void
  selectedSessionId: string | null
  setSelectedSessionId: (id: string | null) => void
  activeSessionAgentName: string
  setActiveSessionAgentName: (name: string) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [server, setServer] = useState<ServerConfig>(defaultServer)
  const [serverStatus, setServerStatus] = useState<ServerStatus>('online')
  const [onboardingComplete, setOnboardingComplete] = useState(false)
  const [tasks, setTasks] = useState<Task[]>(defaultTasks)
  const [jobs, setJobs] = useState<DispatchJob[]>(defaultJobs)
  const [currentScreen, setCurrentScreen] = useState('home')
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null)
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [activeSessionAgentName, setActiveSessionAgentName] = useState('Morty')

  const addTask = (task: Omit<Task, 'id'>) =>
    setTasks(prev => [...prev, { ...task, id: Date.now().toString() }])

  const updateTask = (id: string, patch: Partial<Task>) =>
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, ...patch } : t)))

  const addJob = (job: Omit<DispatchJob, 'id'>) =>
    setJobs(prev => [{ ...job, id: Date.now().toString() }, ...prev])

  return (
    <AppContext.Provider value={{
      server, setServer,
      serverStatus, setServerStatus,
      onboardingComplete, setOnboardingComplete,
      agents: defaultAgents,
      sessions: defaultSessions,
      tasks, addTask, updateTask,
      jobs, addJob,
      activity: defaultActivity,
      usage: defaultUsage,
      currentScreen, setCurrentScreen,
      selectedAgentId, setSelectedAgentId,
      selectedSessionId, setSelectedSessionId,
      activeSessionAgentName, setActiveSessionAgentName,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
