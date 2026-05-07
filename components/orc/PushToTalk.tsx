import { useState } from 'react'
import { TouchableOpacity, StyleSheet } from 'react-native'
import { Feather } from '@expo/vector-icons'
import { colors, radius } from '@/lib/theme'

export function PushToTalk() {
  const [held, setHeld] = useState(false)

  return (
    <TouchableOpacity
      style={[styles.btn, held && styles.btnHeld]}
      onPressIn={() => setHeld(true)}
      onPressOut={() => setHeld(false)}
      activeOpacity={1}
    >
      <Feather name="mic" size={26} color={colors.text} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  btn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.greenAccent,
    shadowColor: colors.greenAccent,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  btnHeld: {
    backgroundColor: colors.greenAccent,
  },
})
