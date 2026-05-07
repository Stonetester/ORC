import { useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

interface WikiPage {
  id: string
  title: string
  summary: string
  tags: string[]
  updatedLabel: string
}

const WIKI_PAGES: WikiPage[] = [
  { id: '1', title: 'OpenClaw Architecture Overview', summary: 'Full design of the OpenClaw agent system — orchestrator, skills, Telegram bridge, and Mongol runtime.', tags: ['openclaw', 'architecture'], updatedLabel: 'today' },
  { id: '2', title: 'Karpathy LLM Notes — How Models Learn', summary: 'Key insights from Andrej Karpathy on transformer architecture, tokenization, and fine-tuning strategies.', tags: ['learning'], updatedLabel: 'yesterday' },
  { id: '3', title: 'Mongol LLM Strategy', summary: 'Small models only (≤8B); deepseek-r1:8b for reasoning, qwen3:8b for general ops, multi-agent via orchestrator.', tags: ['mongol'], updatedLabel: '3d ago' },
  { id: '4', title: 'MUNI Finance Tool — Data Model', summary: 'SQLite schema for transactions, accounts, life events, and forecasting. Budget vs actual logic.', tags: ['muni'], updatedLabel: '5d ago' },
  { id: '5', title: 'Tailscale Network Setup', summary: 'Subnet 10.0.0.0/24, Tailscale 100.x.x.x. Key nodes: Roman (11), Spartan (12), Napoleon (101), Mongol (172).', tags: ['homelab'], updatedLabel: '5d ago' },
  { id: '6', title: 'Proxmox Container Reference', summary: 'CT 100 ModoGusto:8080, CT 102 MUNI:80, CT 103 retired, CT 104 CouchDB, CT 105 Gitea.', tags: ['homelab', 'proxmox'], updatedLabel: '6/26/2026' },
]

const ALL_TAGS = ['All', 'finance', 'homelab', 'learning', 'llm', 'mongol', 'muni']

const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  openclaw:     { bg: colors.greenDim,        text: colors.greenAccent },
  architecture: { bg: colors.bgMuted,         text: colors.textMuted   },
  learning:     { bg: '#1a2a3a',              text: '#4e9ec4'          },
  mongol:       { bg: '#2a1a0a',              text: '#c4822d'          },
  muni:         { bg: '#1a1a2a',              text: '#7a7ac4'          },
  homelab:      { bg: colors.bgMuted,         text: colors.textMuted   },
  proxmox:      { bg: '#1a1a1a',              text: '#999'             },
}

export function WikiScreen() {
  const { setCurrentScreen } = useApp()
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('All')

  const filtered = WIKI_PAGES.filter(p => {
    const matchTag = activeTag === 'All' || p.tags.includes(activeTag)
    const matchQuery = !query || p.title.toLowerCase().includes(query.toLowerCase()) || p.summary.toLowerCase().includes(query.toLowerCase())
    return matchTag && matchQuery
  })

  return (
    <View style={styles.root}>
      <TopBar
        title="Wiki"
        showHamburger
        rightElement={
          <View style={styles.onlinePill}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Mongol online</Text>
          </View>
        }
      />

      {/* Search */}
      <View style={styles.searchWrap}>
        <Feather name="search" size={15} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search wiki..."
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      {/* Tag filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tagScroll} contentContainerStyle={styles.tagContent}>
        {ALL_TAGS.map(tag => (
          <TouchableOpacity
            key={tag}
            style={[styles.tagChip, activeTag === tag && styles.tagChipActive]}
            onPress={() => setActiveTag(tag)}
          >
            <Text style={[styles.tagChipText, activeTag === tag && styles.tagChipTextActive]}>{tag}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Pages list */}
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {filtered.map(page => (
          <TouchableOpacity
            key={page.id}
            style={styles.pageRow}
            activeOpacity={0.7}
            onPress={() => {}}
          >
            <View style={styles.pageInner}>
              <View style={styles.pageTop}>
                <Text style={styles.pageTitle} numberOfLines={1}>{page.title}</Text>
                <Feather name="chevron-right" size={15} color={colors.textDim} />
              </View>
              <Text style={styles.pageSummary} numberOfLines={2}>{page.summary}</Text>
              <View style={styles.pageMeta}>
                <View style={styles.pageTagRow}>
                  {page.tags.map(t => {
                    const tc = TAG_COLORS[t] || { bg: colors.bgMuted, text: colors.textMuted }
                    return (
                      <View key={t} style={[styles.pageTag, { backgroundColor: tc.bg }]}>
                        <Text style={[styles.pageTagText, { color: tc.text }]}>{t}</Text>
                      </View>
                    )
                  })}
                </View>
                <Text style={styles.pageDate}>{page.updatedLabel}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
        {filtered.length === 0 && (
          <Text style={styles.empty}>No pages found</Text>
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} activeOpacity={0.85}>
        <Feather name="plus" size={24} color={colors.text} />
      </TouchableOpacity>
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
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.statusActive },
  onlineText: { fontSize: fonts.size.xs, color: colors.greenAccent, fontWeight: fonts.weight.medium },
  searchWrap: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    marginHorizontal: spacing.lg, marginTop: spacing.md, marginBottom: spacing.xs,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  searchInput: { flex: 1, fontSize: fonts.size.sm, color: colors.text },
  tagScroll: { flexGrow: 0 },
  tagContent: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.xs },
  tagChip: {
    paddingHorizontal: spacing.md, paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.bgMuted,
    borderWidth: 1, borderColor: colors.border,
  },
  tagChipActive: { backgroundColor: colors.greenDim, borderColor: colors.green },
  tagChipText: { fontSize: fonts.size.xs, color: colors.textMuted, fontWeight: fonts.weight.medium },
  tagChipTextActive: { color: colors.greenAccent },
  scroll: { flex: 1 },
  content: { paddingBottom: 100 },
  pageRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pageInner: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  pageTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  pageTitle: {
    flex: 1,
    fontSize: fonts.size.sm,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  pageSummary: {
    fontSize: fonts.size.xs,
    color: colors.textMuted,
    lineHeight: 17,
  },
  pageMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  pageTagRow: { flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' },
  pageTag: {
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: radius.full,
  },
  pageTagText: { fontSize: 10, fontWeight: fonts.weight.medium },
  pageDate: { fontSize: fonts.size.xs, color: colors.textDim },
  empty: { fontSize: fonts.size.sm, color: colors.textMuted, textAlign: 'center', marginTop: 60 },
  fab: {
    position: 'absolute', bottom: 90, right: spacing.lg,
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.greenAccent,
    shadowColor: colors.greenAccent, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
})
