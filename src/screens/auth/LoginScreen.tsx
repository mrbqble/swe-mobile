import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>

export default function LoginScreen({ route }: Props) {
  const { login } = useAuth()
  const [phone, setPhone] = useState(route.params?.phone ?? '')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    if (!phone || !password || loading) return
    setLoading(true)
    setError('')
    try {
      const res = await api.auth.login(phone, password)
      await login(res.tokens ?? res, res.user ?? res)
    } catch (e: any) {
      if (e.status === 401) {
        setError('Неверный пароль')
      } else if (e.status === 403) {
        setError('Ваш аккаунт заблокирован. Свяжитесь с поддержкой.')
      } else {
        toastShow('Ошибка', e?.message ?? 'Что-то пошло не так')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.inner}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Text style={styles.header}>Войти</Text>

        <Text style={styles.label}>Телефон</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoCapitalize="none"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={[styles.label, { marginTop: 16 }]}>Пароль</Text>
        <View style={styles.pwRow}>
          <TextInput
            style={[styles.input, { flex: 1, borderWidth: 0 }]}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPw}
            autoCapitalize="none"
            placeholderTextColor="#9CA3AF"
          />
          <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPw(!showPw)}>
            <Text style={styles.eyeText}>{showPw ? '🙈' : '👁'}</Text>
          </TouchableOpacity>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.btn, (!phone || !password || loading) && styles.btnDisabled]}
          onPress={handleLogin}
          disabled={!phone || !password || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Войти</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.forgotRow}
          onPress={() => toastShow('Восстановление через поддержку')}
        >
          <Text style={styles.forgotText}>Забыли пароль?</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  inner: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
  header: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 32 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
    marginBottom: 0,
  },
  pwRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingRight: 12,
  },
  eyeBtn: { padding: 4 },
  eyeText: { fontSize: 18 },
  errorText: { color: '#EF4444', fontSize: 14, marginTop: 8, marginBottom: 8 },
  btn: {
    backgroundColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  forgotRow: { marginTop: 16, alignItems: 'center' },
  forgotText: { color: '#1A3C6E', fontSize: 14, fontWeight: '500' },
})
