import { useState, useRef } from 'react'
import { View, StyleSheet } from 'react-native'
import { useApp } from '@/lib/app-context'
import { BottomNav } from './BottomNav'
import { SideDrawer } from './SideDrawer'
import { HomeScreen } from './screens/HomeScreen'
import { AgentsScreen } from './screens/AgentsScreen'
import { AgentDetailScreen } from './screens/AgentDetailScreen'
import { SessionsScreen } from './screens/SessionsScreen'
import { SessionDetailScreen } from './screens/SessionDetailScreen'
import { BoardScreen } from './screens/BoardScreen'
import { DispatchScreen } from './screens/DispatchScreen'
import { WikiScreen } from './screens/WikiScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { ActivityScreen } from './screens/ActivityScreen'
import { UsageScreen } from './screens/UsageScreen'
import { OfflineScreen } from './screens/OfflineScreen'
import { OnboardingScreen } from './screens/OnboardingScreen'
import { NewSessionModal } from './screens/NewSessionModal'
import { colors } from '@/lib/theme'

const TABS = ['home', 'sessions', 'board', 'dispatch', 'agents', 'wiki', 'activity', 'usage']

export function OrcApp() {
  const { currentScreen, serverStatus, onboardingComplete } = useApp()
  const [showNewSession, setShowNewSession] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const prevScreen = useRef('home')

  if (!onboardingComplete) return <OnboardingScreen />
  if (serverStatus === 'offline') return <OfflineScreen />

  const renderScreen = () => {
    if (currentScreen !== 'agent-detail') prevScreen.current = currentScreen
    switch (currentScreen) {
      case 'home':           return <HomeScreen onNewSession={() => setShowNewSession(true)} onOpenDrawer={() => setDrawerOpen(true)} />
      case 'sessions':       return <SessionsScreen onNewSession={() => setShowNewSession(true)} />
      case 'session-detail': return <SessionDetailScreen />
      case 'board':          return <BoardScreen />
      case 'dispatch':       return <DispatchScreen />
      case 'agents':         return <AgentsScreen />
      case 'agent-detail':   return <AgentDetailScreen fromScreen={prevScreen.current} />
      case 'wiki':           return <WikiScreen />
      case 'settings':       return <SettingsScreen />
      case 'activity':       return <ActivityScreen />
      case 'usage':          return <UsageScreen />
      default:               return <HomeScreen onNewSession={() => setShowNewSession(true)} onOpenDrawer={() => setDrawerOpen(true)} />
    }
  }

  const showNav = TABS.includes(currentScreen)

  return (
    <View style={styles.root}>
      <View style={styles.screen}>{renderScreen()}</View>
      {showNav && <BottomNav />}
      <NewSessionModal visible={showNewSession} onClose={() => setShowNewSession(false)} />
      <SideDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  screen: { flex: 1 },
})
