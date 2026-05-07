import { ScrollView, View, Text, TouchableOpacity, Switch, StyleSheet } from 'react-native'
import { useState } from 'react'
import { Feather } from '@expo/vector-icons'
import { useApp } from '@/lib/app-context'
import { TopBar } from '../TopBar'
import { OrcAvatar } from '../OrcAvatar'
import { colors, fonts, spacing, radius } from '@/lib/theme'

export function SettingsScreen() {
  const { setCurrentScreen } = useApp()

  const [taskComplete, setTaskComplete] = useState(true)
  const [needsApproval, setNeedsApproval] = useState(true)
  const [serverStatus, setServerStatusNotif] = useState(true)

  return (
    <View style={styles.root}>
      <TopBar
        title="Settings"
        showBack
        onBack={() => setCurrentScreen('home')}
        rightElement={
          <View style={styles.onlinePill}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Mongol online</Text>
          </View>
        }
      />

      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>

        {/* ACCOUNT */}
        <Text style={styles.sectionHeader}>ACCOUNT</Text>
        <View style={styles.card}>
          <TouchableOpacity style={[styles.row, styles.rowBorder]}>
            <OrcAvatar name="K" size={40} />
            <View style={styles.rowInfo}>
              <Text style={styles.rowLabel}>Keaton</Text>
              <Text style={styles.rowSub}>keatonwdick@gmail.com</Text>
            </View>
          </TouchableOpacity>
          <SettingsRow label="Profile" icon="user" last />
        </View>

        {/* CONNECTION */}
        <Text style={styles.sectionHeader}>CONNECTION</Text>
        <View style={styles.card}>
          <SettingsRow label="Tailscale Hostname" icon="wifi" value="mongol.tail..." />
          <SettingsRow label="Gateway Port" icon="globe" value="18789" />
          <SettingsRow label="Auth Token" icon="lock" value="••••••••" />
          <SettingsRow label="Server Status (demo)" icon="activity" value="online" valueColor={colors.statusActive} last />
        </View>

        {/* BOARD */}
        <Text style={styles.sectionHeader}>BOARD</Text>
        <View style={styles.card}>
          <SettingsRow label="Default Project" icon="trello" value="openGo" />
          <SettingsRow label="Tag Colors" icon="tag" last />
        </View>

        {/* AGENTS */}
        <Text style={styles.sectionHeader}>AGENTS</Text>
        <View style={styles.card}>
          <SettingsRow label="Default Agent" icon="cpu" value="Morty" last />
        </View>

        {/* VOICE */}
        <Text style={styles.sectionHeader}>VOICE</Text>
        <View style={styles.card}>
          <SettingsRow label="STT Language" icon="mic" value="English" />
          <SettingsRow label="TTS" icon="volume-2" value="On" />
          <SettingsRow label="Speed" icon="zap" value="1.0×" last />
        </View>

        {/* APPEARANCE */}
        <Text style={styles.sectionHeader}>APPEARANCE</Text>
        <View style={styles.card}>
          <SettingsRow label="Theme" icon="moon" value="Dark" last />
        </View>

        {/* NOTIFICATIONS */}
        <Text style={styles.sectionHeader}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={[styles.row, styles.rowBorder]}>
            <Feather name="check-circle" size={16} color={colors.textMuted} style={styles.rowIcon} />
            <Text style={styles.rowLabel}>Task Complete</Text>
            <Switch value={taskComplete} onValueChange={setTaskComplete} trackColor={{ false: colors.bgMuted, true: colors.green }} thumbColor={colors.text} />
          </View>
          <View style={[styles.row, styles.rowBorder]}>
            <Feather name="alert-circle" size={16} color={colors.textMuted} style={styles.rowIcon} />
            <Text style={styles.rowLabel}>Needs Approval</Text>
            <Switch value={needsApproval} onValueChange={setNeedsApproval} trackColor={{ false: colors.bgMuted, true: colors.green }} thumbColor={colors.text} />
          </View>
          <View style={styles.row}>
            <Feather name="bell" size={16} color={colors.textMuted} style={styles.rowIcon} />
            <Text style={styles.rowLabel}>Server Status</Text>
            <Switch value={serverStatus} onValueChange={setServerStatusNotif} trackColor={{ false: colors.bgMuted, true: colors.green }} thumbColor={colors.text} />
          </View>
        </View>

        {/* OTHER */}
        <Text style={styles.sectionHeader}>OTHER</Text>
        <View style={styles.card}>
          <SettingsRow label="Privacy" icon="shield" />
          <SettingsRow label="About" icon="info" last />
        </View>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </View>
  )
}

function SettingsRow({ label, icon, value, valueColor, last }: {
  label: string; icon: string; value?: string; valueColor?: string; last?: boolean
}) {
  return (
    <TouchableOpacity style={[styles.row, !last && styles.rowBorder]}>
      <Feather name={icon as any} size={16} color={colors.textMuted} style={styles.rowIcon} />
      <Text style={styles.rowLabel}>{label}</Text>
      {value && <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>}
      <Feather name="chevron-right" size={15} color={colors.textDim} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { paddingVertical: spacing.md },
  onlinePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: spacing.sm, paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.greenDim,
    borderWidth: 1, borderColor: colors.green,
  },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.statusActive },
  onlineText: { fontSize: fonts.size.xs, color: colors.greenAccent, fontWeight: fonts.weight.medium },
  sectionHeader: {
    fontSize: 11,
    fontWeight: fonts.weight.semibold,
    color: colors.textMuted,
    letterSpacing: 0.7,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    textTransform: 'uppercase',
  },
  card: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
    gap: spacing.sm,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowIcon: { width: 20 },
  rowInfo: { flex: 1 },
  rowLabel: { flex: 1, fontSize: fonts.size.sm, color: colors.text },
  rowSub: { fontSize: fonts.size.xs, color: colors.textMuted, marginTop: 1 },
  rowValue: { fontSize: fonts.size.sm, color: colors.textMuted, marginRight: spacing.xs },
})
