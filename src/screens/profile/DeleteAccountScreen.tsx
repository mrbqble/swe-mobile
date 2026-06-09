import React, { useState, useRef } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<ProfileStackParamList, 'DeleteAccount'>

const CODE_LENGTH = 6

function parseCountryCode(phone: string): string {
  if (phone.startsWith('+996')) return '+996'
  if (phone.startsWith('+998')) return '+998'
  if (phone.startsWith('+992')) return '+992'
  return '+7'
}

export default function DeleteAccountScreen({ navigation }: Props) {
  const { logout, user } = useAuth()
  const [stage, setStage] = useState<'warning' | 'otp'>('warning')
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputs = useRef<Array<TextInput | null>>([])

  async function requestCode() {
    if (!user) return
    setLoading(true)
    try {
      await api.profile.requestDelete(user.phone, parseCountryCode(user.phone))
      setStage('otp')
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setLoading(false)
    }
  }

  async function confirmDelete(code: string) {
    setLoading(true)
    setError('')
    try {
      await api.profile.confirmDelete(code)
      await logout()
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
      if (code.length === CODE_LENGTH) confirmDelete(code)
    }
  }

  function onKeyPress(e: any, index: number) {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus()
    }
  }

  if (stage === 'warning') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.header}>Удалить аккаунт</Text>
          <Text style={styles.warningText}>
            Это действие необратимо. После удаления:{'\n'}
            • Все ваши данные будут удалены{'\n'}
            • Реферальный код станет недействительным{'\n'}
            • Вы потеряете доступ к команде и истории заказов{'\n\n'}
            Для подтверждения на ваш телефон будет отправлен код.
          </Text>
          <TouchableOpacity
            style={[styles.dangerBtn, loading && styles.btnDisabled]}
            onPress={requestCode}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.dangerBtnText}>Отправить код</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelText}>Отмена</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Подтвердите удаление</Text>
      <Text style={styles.sub}>Введите код из SMS</Text>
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
      {loading && <ActivityIndicator color="#EF4444" style={{ marginTop: 16 }} />}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  content: { flex: 1 },
  warningIcon: { fontSize: 40, marginBottom: 16 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 16 },
  warningText: { fontSize: 14, color: '#374151', lineHeight: 24, marginBottom: 32 },
  dangerBtn: { backgroundColor: '#EF4444', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginBottom: 12 },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  dangerBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  cancelBtn: { alignItems: 'center', paddingVertical: 12 },
  cancelText: { color: '#6B7280', fontWeight: '500', fontSize: 15 },
  sub: { fontSize: 15, color: '#6B7280', marginBottom: 32 },
  boxRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  box: { flex: 1, aspectRatio: 1, maxWidth: 48, borderWidth: 1.5, borderColor: '#E5E7EB', borderRadius: 10, fontSize: 22, fontWeight: '700', color: '#111827' },
  boxError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 14 },
})
