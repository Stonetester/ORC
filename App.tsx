import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { AppProvider } from '@/lib/app-context'
import { OrcApp } from '@/components/orc/OrcApp'

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="#0a0f0a" />
      <AppProvider>
        <OrcApp />
      </AppProvider>
    </SafeAreaProvider>
  )
}
