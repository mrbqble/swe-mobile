import React, { useState, useRef, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailConfirm'>

const CODE_LENGTH = 6
const RESEND_COOLDOWN = 60

export default function EmailConfirmScreen({ route, navigation }: Props) {
  const { tokens, user } = route.params
  const { login } = useAuth()

  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [timer, setTimer] = useState(RESEND_COOLDOWN)
  const [loading, setLoading] = useState(false)
  const inputs = useRef<Array<TextInput | null>>([])

  useEffect(() => {
    if (timer <= 0) return
    const id = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [timer])

  async function skip() {
    await login(tokens, user)
  }

  async function verify(code: string) {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      await api.user.confirmEmail(code)
      toastShow('Email подтверждён')
      await login(tokens, { ...user, email_confirmed: true })
    } catch (e: any) {
      setDigits(Array(CODE_LENGTH).fill(''))
      inputs.current[0]?.focus()
      setError('Неверный код. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }

  function onDigitChange(text: string, index: number) {
    const d = text.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = d
    setDigits(next)
    if (d && index < CODE_LENGTH - 1) inputs.current[index + 1]?.focus()
    if (d && index === CODE_LENGTH - 1) {
      const code = next.join('')
      if (code.length === CODE_LENGTH) verify(code)
    }
  }

  function onKeyPress(e: any, index: number) {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.skipBtn} onPress={skip}>
        <Text style={styles.skipText}>Пропустить</Text>
      </TouchableOpacity>

      <Text style={styles.header}>Подтвердите email</Text>
      {user.email && <Text style={styles.emailText}>{user.email}</Text>}
      <Text style={styles.sub}>Введите код из письма</Text>

      <View style={styles.boxRow}>
        {digits.map((d, i) => (
          <TextInput
            key={i}
            ref={(r) => { inputs.current[i] = r }}
            style={[styles.box, error ? styles.boxError : null]}
            value={d}
            onChangeText={(t) => onDigitChange(t, i)}
            onKeyPress={(e) => onKeyPress(e, i)}
            keyboardType="number-pad"
            maxLength={1}
            textAlign="center"
            editable={!loading}
          />
        ))}
      </View>

      {loading && <ActivityIndicator color="#1A3C6E" style={{ marginTop: 16 }} />}
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.resendRow}>
        {timer > 0 ? (
          <Text style={styles.timerText}>Отправить ещё раз ({timer})</Text>
        ) : (
          <TouchableOpacity
            onPress={() => {
              setTimer(RESEND_COOLDOWN)
              setError('')
              setDigits(Array(CODE_LENGTH).fill(''))
            }}
          >
            <Text style={styles.resendLink}>Отправить ещё раз</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 16 },
  skipBtn: { alignSelf: 'flex-end', padding: 8 },
  skipText: { color: '#1A3C6E', fontWeight: '600', fontSize: 14 },
  header: { fontSize: 26, fontWeight: '700', color: '#111827', marginTop: 16, marginBottom: 8 },
  emailText: { fontSize: 16, color: '#1A3C6E', fontWeight: '600', marginBottom: 4 },
  sub: { fontSize: 14, color: '#6B7280', marginBottom: 32 },
  boxRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 24 },
  box: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 48,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
  },
  boxError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 14, marginTop: 4 },
  resendRow: { marginTop: 16, alignItems: 'center' },
  timerText: { fontSize: 14, color: '#9CA3AF' },
  resendLink: { fontSize: 14, color: '#1A3C6E', fontWeight: '600' },
})
