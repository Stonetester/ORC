import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '@/lib/app-context'
import { colors, fonts, spacing, radius } from '@/lib/theme'

export function OfflineScreen() {
  const { server, setCurrentScreen, setServerStatus } = useApp()
  const insets = useSafeAreaInsets()

  const handleSoundHorn = () => {
    setServerStatus('waking')
    // TODO: POST to wake broker
    setTimeout(() => setServerStatus('online'), 4000)
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.iconWrap}>
        <Text style={styles.skull}>☽</Text>
        <View style={styles.ring1} />
        <View style={styles.ring2} />
        <View style={styles.ring3} />
      </View>

      <Text style={styles.title}>The Stronghold is dark</Text>
      <Text style={styles.subtitle}>{server.name || 'Your server'} is not responding</Text>

      <View style={styles.card}>
        <Text style={styles.cardText}>Your command is queued — it will be sent the moment the Stronghold wakes.</Text>
        <Text style={styles.cardSub}>Usually takes ~25 seconds</Text>
      </View>

      <TouchableOpacity style={styles.hornButton} onPress={handleSoundHorn} activeOpacity={0.8}>
        <Text style={styles.hornText}>🔊 Sound the Horn</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setCurrentScreen('home')} style={styles.cancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  iconWrap: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  skull: {
    fontSize: 48,
    position: 'absolute',
    zIndex: 10,
  },
  ring1: { position: 'absolute', width: 120, height: 120, borderRadius: 60, borderWidth: 1, borderColor: colors.green + '30' },
  ring2: { position: 'absolute', width: 90, height: 90, borderRadius: 45, borderWidth: 1, borderColor: colors.green + '50' },
  ring3: { position: 'absolute', width: 64, height: 64, borderRadius: 32, borderWidth: 1, borderColor: colors.green + '80' },
  title: {
    fontSize: fonts.size.xxl,
    fontWeight: fonts.weight.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fonts.size.base,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  card: {
    width: '100%',
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardText: {
    fontSize: fonts.size.sm,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  cardSub: {
    fontSize: fonts.size.sm,
    color: colors.text,
    fontWeight: fonts.weight.medium,
  },
  hornButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.full,
    backgroundColor: colors.green,
    borderWidth: 1,
    borderColor: colors.greenAccent,
    marginBottom: spacing.lg,
  },
  hornText: {
    fontSize: fonts.size.base,
    fontWeight: fonts.weight.semibold,
    color: colors.text,
  },
  cancel: {
    padding: spacing.sm,
  },
  cancelText: {
    fontSize: fonts.size.sm,
    color: colors.textMuted,
  },
})
