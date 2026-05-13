import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'
import LoadingOverlay from '../../components/LoadingOverlay'

type Props = NativeStackScreenProps<ProfileStackParamList, 'ChangeRefCode'>

const REF_CODE_REGEX = /^[A-Z0-9]{4,10}$/

export default function ChangeRefCodeScreen({ navigation }: Props) {
  const { user, updateUser } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const isValid = REF_CODE_REGEX.test(code)

  function handleChange(text: string) {
    const upper = text.toUpperCase().replace(/[^A-Z0-9]/g, '')
    setCode(upper)
    if (upper.length > 0 && !REF_CODE_REGEX.test(upper)) {
      setError('От 4 до 10 символов, только буквы A-Z и цифры 0-9')
    } else {
      setError('')
    }
  }

  async function handleSave() {
    if (!isValid || saving) return
    setSaving(true)
    try {
      const updated = await api.profile.changeRefCode(code)
      updateUser(updated ?? { ...user!, ref_code: code, ref_code_changed: true })
      toastShow('Реф. код изменён')
      navigation.goBack()
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={saving} />
      <Text style={styles.header}>Изменить код</Text>
      <Text style={styles.note}>Вы можете изменить код один раз. Это действие необратимо.</Text>
      <Text style={styles.label}>Новый код</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        value={code}
        onChangeText={handleChange}
        autoCapitalize="characters"
        placeholder="MYCODE123"
        placeholderTextColor="#9CA3AF"
        maxLength={10}
        autoFocus
        editable={!saving}
      />
      {!!error && <Text style={styles.errorText}>{error}</Text>}
      <TouchableOpacity
        style={[styles.btn, (!isValid || saving) && styles.btnDisabled]}
        onPress={handleSave}
        disabled={!isValid || saving}
      >
        <Text style={styles.btnText}>Сохранить</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 8 },
  note: { fontSize: 14, color: '#6B7280', marginBottom: 24, lineHeight: 20 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, fontSize: 18, color: '#111827', letterSpacing: 1, marginBottom: 4 },
  inputError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13, marginBottom: 16 },
  btn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 16 },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
