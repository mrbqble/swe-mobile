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
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<AuthStackParamList, 'Otp'>

const CODE_LENGTH = 6
const RESEND_COOLDOWN = 60

export default function OtpScreen({ route, navigation }: Props) {
  const { phone, country_code, mode } = route.params
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [timer, setTimer] = useState(RESEND_COOLDOWN)
  const [loading, setLoading] = useState(false)
  const inputs = useRef<Array<TextInput | null>>([])

  useEffect(() => {
    if (timer <= 0) return
    const id = setInterval(() => setTimer((t) => t - 1), 1000)
    return () => clearInterval(id)
  }, [timer])

  async function verify(code: string) {
    if (loading) return
    setLoading(true)
    setError('')
    let res: any
    try {
      res = await api.auth.verifyOtp(phone, code, mode)
    } catch (e: any) {
      const next = attempts + 1
      setAttempts(next)
      setDigits(Array(CODE_LENGTH).fill(''))
      inputs.current[0]?.focus()
      if (next >= 3) {
        setError('Слишком много попыток. Попробуйте через 15 минут.')
      } else {
        setError(e?.message ?? 'Неверный код. Попробуйте ещё раз.')
      }
      setLoading(false)
      return
    }

    try {
      if (!res.verified) {
        const next = attempts + 1
        setAttempts(next)
        setDigits(Array(CODE_LENGTH).fill(''))
        inputs.current[0]?.focus()
        setError(next >= 3 ? 'Слишком много попыток. Попробуйте через 15 минут.' : 'Неверный код. Попробуйте ещё раз.')
        return
      }

      if (mode === 'register') {
        if (!res.is_registered) {
          navigation.replace('RegisterStep1', { phone, country_code })
        } else if (res.account_state === 'email_unconfirmed') {
          setError('Email не подтверждён. Войдите через Вход.')
        } else if (res.account_state === 'blocked') {
          setError('Аккаунт заблокирован. Обратитесь в поддержку.')
        } else {
          navigation.navigate('Login', { phone })
        }
      } else if (mode === 'login') {
        if (!res.is_registered) {
          setError('Аккаунт не найден. Сначала зарегистрируйтесь.')
          setDigits(Array(CODE_LENGTH).fill(''))
          inputs.current[0]?.focus()
        } else if (res.account_state === 'blocked') {
          setError('Аккаунт заблокирован. Обратитесь в поддержку.')
        } else {
          navigation.navigate('Login', { phone })
        }
      } else if (mode === 'forgot') {
        toastShow('ОТП подтверждён', 'Функция сброса пароля в разработке')
      }
    } catch (e: any) {
      toastShow('Ошибка', e?.message ?? 'Что-то пошло не так')
    } finally {
      setLoading(false)
    }
  }

  function onDigitChange(text: string, index: number) {
    const d = text.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[index] = d
    setDigits(next)
    if (d && index < CODE_LENGTH - 1) {
      inputs.current[index + 1]?.focus()
    }
    if (d && index === CODE_LENGTH - 1) {
      const code = [...next].join('')
      if (code.length === CODE_LENGTH) verify(code)
    }
  }

  function onKeyPress(e: any, index: number) {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  async function resend() {
    try {
      await api.auth.sendOtp(phone, country_code, mode)
      setTimer(RESEND_COOLDOWN)
      setAttempts(0)
      setError('')
      setDigits(Array(CODE_LENGTH).fill(''))
    } catch (e: any) {
      toastShow('Ошибка', e?.message ?? 'Не удалось отправить код')
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Введите код</Text>
      <Text style={styles.sub}>{phone}</Text>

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
            editable={attempts < 3 && !loading}
          />
        ))}
      </View>

      {loading && <ActivityIndicator color="#1A3C6E" style={{ marginTop: 16 }} />}
      {!!error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.resendRow}>
        {timer > 0 ? (
          <Text style={styles.timerText}>Отправить снова ({timer})</Text>
        ) : (
          <TouchableOpacity onPress={resend} disabled={attempts >= 3}>
            <Text style={styles.resendLink}>Отправить снова</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24, paddingTop: 40 },
  header: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 8 },
  sub: { fontSize: 15, color: '#6B7280', marginBottom: 32 },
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
  errorText: { color: '#EF4444', fontSize: 14, marginTop: 4, marginBottom: 8 },
  resendRow: { marginTop: 16, alignItems: 'center' },
  timerText: { fontSize: 14, color: '#9CA3AF' },
  resendLink: { fontSize: 14, color: '#1A3C6E', fontWeight: '600' },
})
