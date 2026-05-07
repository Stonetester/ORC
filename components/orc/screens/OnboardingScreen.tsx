import { useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useApp } from '@/lib/app-context'
import { colors, fonts, spacing, radius } from '@/lib/theme'

type Step = 'welcome' | 'user-type' | 'connection' | 'server' | 'done'

export function OnboardingScreen() {
  const { setServer, setOnboardingComplete } = useApp()
  const insets = useSafeAreaInsets()
  const [step, setStep] = useState<Step>('welcome')
  const [userType, setUserType] = useState<'local' | 'remote' | null>(null)
  const [serverName, setServerName] = useState('My Stronghold')
  const [host, setHost] = useState('')
  const [port, setPort] = useState('11434')

  const handleFinish = () => {
    setServer({
      name: serverName.trim() || 'My Stronghold',
      host: host.trim(),
      port: parseInt(port) || 11434,
      mode: userType,
      ollamaPort: parseInt(port) || 11434,
      currentModel: 'qwen3:8b',
    })
    setOnboardingComplete(true)
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Progress dots */}
      <View style={styles.dots}>
        {(['welcome', 'user-type', 'connection', 'server', 'done'] as Step[]).map((s, i) => (
          <View
            key={s}
            style={[styles.dot, step === s && styles.dotActive,
              (['welcome', 'user-type', 'connection', 'server', 'done'] as Step[]).indexOf(step) > i && styles.dotDone
            ]}
          />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {step === 'welcome' && <WelcomeStep onNext={() => setStep('user-type')} />}
        {step === 'user-type' && (
          <UserTypeStep
            selected={userType}
            onSelect={t => { setUserType(t); setStep('connection') }}
          />
        )}
        {step === 'connection' && (
          <ConnectionStep
            userType={userType}
            onNext={() => setStep('server')}
            onBack={() => setStep('user-type')}
          />
        )}
        {step === 'server' && (
          <ServerStep
            name={serverName} setName={setServerName}
            host={host} setHost={setHost}
            port={port} setPort={setPort}
            onNext={() => setStep('done')}
            onBack={() => setStep('connection')}
          />
        )}
        {step === 'done' && <DoneStep onFinish={handleFinish} />}
      </ScrollView>
    </View>
  )
}

function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <View style={styles.step}>
      <Text style={styles.bigIcon}>⚔</Text>
      <Text style={styles.heroTitle}>Welcome to ORC</Text>
      <Text style={styles.heroSub}>Orchestrator</Text>
      <Text style={styles.heroDesc}>
        Command your locally-hosted AI from anywhere. Your horde, your hardware, your rules.
      </Text>
      <View style={styles.featureList}>
        {[
          '👁 Talk to your LLM from anywhere',
          '⚔ Manage multiple AI agents',
          '☽ Push-to-talk voice control',
          '🔒 Secure — your data never leaves your server',
          '🌑 Wake your server remotely',
        ].map(f => (
          <Text key={f} style={styles.featureItem}>{f}</Text>
        ))}
      </View>
      <TouchableOpacity style={styles.primaryBtn} onPress={onNext} activeOpacity={0.8}>
        <Text style={styles.primaryBtnText}>Begin →</Text>
      </TouchableOpacity>
    </View>
  )
}

function UserTypeStep({ selected, onSelect }: { selected: 'local' | 'remote' | null; onSelect: (t: 'local' | 'remote') => void }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>How will you use ORC?</Text>
      <Text style={styles.stepSub}>This determines how we set up your connection.</Text>

      <TouchableOpacity
        style={[styles.optionCard, selected === 'local' && styles.optionCardActive]}
        onPress={() => onSelect('local')}
        activeOpacity={0.8}
      >
        <Text style={styles.optionIcon}>🏠</Text>
        <View style={styles.optionInfo}>
          <Text style={styles.optionTitle}>Mostly at home</Text>
          <Text style={styles.optionDesc}>Phone is usually on the same WiFi as my server. Simple local IP connection.</Text>
        </View>
        {selected === 'local' && <Text style={styles.check}>✓</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.optionCard, selected === 'remote' && styles.optionCardActive]}
        onPress={() => onSelect('remote')}
        activeOpacity={0.8}
      >
        <Text style={styles.optionIcon}>🌍</Text>
        <View style={styles.optionInfo}>
          <Text style={styles.optionTitle}>From anywhere</Text>
          <Text style={styles.optionDesc}>I want to connect remotely — from work, traveling, anywhere. Uses a secure VPN tunnel.</Text>
        </View>
        {selected === 'remote' && <Text style={styles.check}>✓</Text>}
      </TouchableOpacity>
    </View>
  )
}

function ConnectionStep({ userType, onNext, onBack }: { userType: 'local' | 'remote' | null; onNext: () => void; onBack: () => void }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>
        {userType === 'remote' ? 'Set up remote access' : 'Local connection'}
      </Text>

      {userType === 'local' ? (
        <>
          <Text style={styles.stepDesc}>
            ORC will connect directly to your server's local IP address. Make sure your phone and server are on the same WiFi network.
          </Text>
          <View style={styles.infoBox}>
            <Text style={styles.infoStep}>1. Make sure Ollama is running on your server</Text>
            <Text style={styles.infoStep}>2. Find your server's local IP (e.g. 192.168.1.x)</Text>
            <Text style={styles.infoStep}>3. Enter it on the next screen</Text>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.stepDesc}>
            ORC uses Netbird — a free, open-source WireGuard overlay — to create a secure private tunnel between your phone and server. Your data never touches third-party servers.
          </Text>
          <View style={styles.infoBox}>
            <Text style={styles.infoStep}>1. Install Netbird on your server</Text>
            <Text style={styles.infoStep}>   → netbird.io/download</Text>
            <Text style={styles.infoStep}>2. Install Netbird on this device (from the App Store)</Text>
            <Text style={styles.infoStep}>3. Connect both to the same Netbird network</Text>
            <Text style={styles.infoStep}>4. Your server will get a stable private IP (100.x.x.x)</Text>
            <Text style={styles.infoStep}>5. Enter that IP on the next screen</Text>
          </View>
          <Text style={styles.altNote}>
            Already using Tailscale, ZeroTier, or your own WireGuard? That works too — just enter your server's VPN IP.
          </Text>
        </>
      )}

      <View style={styles.navRow}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={onNext} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function ServerStep({ name, setName, host, setHost, port, setPort, onNext, onBack }: any) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepTitle}>Your Stronghold</Text>
      <Text style={styles.stepSub}>Tell ORC where to find your server.</Text>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Stronghold name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="My Stronghold"
          placeholderTextColor={colors.textMuted}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Server IP address</Text>
        <TextInput
          style={styles.input}
          value={host}
          onChangeText={setHost}
          placeholder="192.168.1.100"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="url"
        />
        <Text style={styles.fieldHint}>Local IP (e.g. 192.168.1.x) or VPN IP (e.g. 100.x.x.x)</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.fieldLabel}>Ollama port</Text>
        <TextInput
          style={styles.input}
          value={port}
          onChangeText={setPort}
          placeholder="11434"
          placeholderTextColor={colors.textMuted}
          keyboardType="number-pad"
        />
        <Text style={styles.fieldHint}>Default Ollama port is 11434</Text>
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primaryBtn} onPress={onNext} activeOpacity={0.8}>
          <Text style={styles.primaryBtnText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

function DoneStep({ onFinish }: { onFinish: () => void }) {
  return (
    <View style={styles.step}>
      <Text style={styles.bigIcon}>⚔</Text>
      <Text style={styles.heroTitle}>Your horde awaits</Text>
      <Text style={styles.heroDesc}>
        ORC is ready. Add your AI agents, dispatch commands, and command your stronghold from anywhere.
      </Text>
      <TouchableOpacity style={styles.primaryBtn} onPress={onFinish} activeOpacity={0.8}>
        <Text style={styles.primaryBtnText}>Enter the Stronghold →</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.bgMuted },
  dotActive: { backgroundColor: colors.greenAccent, width: 18 },
  dotDone: { backgroundColor: colors.green },
  content: { padding: spacing.xl, paddingBottom: spacing.xxl },
  step: { gap: spacing.lg },
  bigIcon: { fontSize: 56, textAlign: 'center' },
  heroTitle: { fontSize: fonts.size.xxxl, fontWeight: fonts.weight.heavy, color: colors.text, textAlign: 'center' },
  heroSub: { fontSize: fonts.size.lg, color: colors.greenAccent, textAlign: 'center', marginTop: -spacing.md },
  heroDesc: { fontSize: fonts.size.base, color: colors.textMuted, textAlign: 'center', lineHeight: 24 },
  featureList: { gap: spacing.sm, backgroundColor: colors.bgCard, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  featureItem: { fontSize: fonts.size.base, color: colors.text, lineHeight: 24 },
  stepTitle: { fontSize: fonts.size.xxl, fontWeight: fonts.weight.bold, color: colors.text },
  stepSub: { fontSize: fonts.size.base, color: colors.textMuted, marginTop: -spacing.sm },
  stepDesc: { fontSize: fonts.size.base, color: colors.textMuted, lineHeight: 24 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  optionCardActive: { borderColor: colors.greenAccent, backgroundColor: colors.greenDim + '40' },
  optionIcon: { fontSize: 28 },
  optionInfo: { flex: 1 },
  optionTitle: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
  optionDesc: { fontSize: fonts.size.sm, color: colors.textMuted, lineHeight: 20, marginTop: spacing.xs },
  check: { fontSize: 18, color: colors.greenAccent, fontWeight: fonts.weight.bold },
  infoBox: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  infoStep: { fontSize: fonts.size.sm, color: colors.textMuted, lineHeight: 20, fontFamily: 'monospace' },
  altNote: { fontSize: fonts.size.sm, color: colors.textMuted, fontStyle: 'italic' },
  field: { gap: spacing.xs },
  fieldLabel: { fontSize: fonts.size.sm, fontWeight: fonts.weight.medium, color: colors.textMuted },
  input: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.text,
    fontSize: fonts.size.base,
    fontFamily: 'monospace',
  },
  fieldHint: { fontSize: fonts.size.xs, color: colors.textDim },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  backBtn: { padding: spacing.sm },
  backBtnText: { fontSize: fonts.size.base, color: colors.textMuted },
  primaryBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    backgroundColor: colors.green,
    borderWidth: 1,
    borderColor: colors.greenAccent,
  },
  primaryBtnText: { fontSize: fonts.size.base, fontWeight: fonts.weight.semibold, color: colors.text },
})
