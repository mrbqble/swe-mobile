import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { toastShow } from '../../helpers/toast'
import LoadingOverlay from '../../components/LoadingOverlay'

type Props = NativeStackScreenProps<ProfileStackParamList, 'IpToo'>

export default function IpTooScreen({ navigation }: Props) {
  const [iinBin, setIinBin] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isValid = /^\d{12}$/.test(iinBin)

  async function handleBind() {
    if (!isValid || saving) return
    setSaving(true)
    setError('')
    try {
      const res = await api.ipToo.bind(iinBin)
      if (res?.status === 'verified') {
        toastShow('Подтверждено')
      } else {
        toastShow('Отправлено на проверку')
      }
      navigation.goBack()
    } catch (e: any) {
      setError(e?.message ?? 'Ошибка привязки')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={saving} />
      <Text style={styles.header}>Привязать ИП / ТОО</Text>
      <Text style={styles.info}>
        ИИН для ИП, БИН для ТОО. Данные проверяются через stat.gov.kz.
      </Text>
      <Text style={styles.label}>ИИН / БИН (12 цифр)</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        value={iinBin}
        onChangeText={(t) => { setIinBin(t.replace(/\D/g, '').slice(0, 12)); setError('') }}
        keyboardType="number-pad"
        placeholder="000000000000"
        placeholderTextColor="#9CA3AF"
        maxLength={12}
        autoFocus
        editable={!saving}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
      <TouchableOpacity
        style={[styles.btn, (!isValid || saving) && styles.btnDisabled]}
        onPress={handleBind}
        disabled={!isValid || saving}
      >
        <Text style={styles.btnText}>Привязать</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 8 },
  info: { fontSize: 14, color: '#6B7280', lineHeight: 20, marginBottom: 24 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, fontSize: 18, color: '#111827', letterSpacing: 2, marginBottom: 4 },
  inputError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13, marginBottom: 8 },
  btn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 16 },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
