import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { toastShow } from '../../helpers/toast'
import LoadingOverlay from '../../components/LoadingOverlay'

type Props = NativeStackScreenProps<ProfileStackParamList, 'ChangePassword'>

function checkRules(pw: string) {
  return {
    length: pw.length >= 8,
    letter: /[a-zA-Zа-яА-Я]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^a-zA-Zа-яА-Я\d\s]/.test(pw),
  }
}

const RuleRow = ({ ok, label }: { ok: boolean; label: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
    <Text style={{ color: ok ? '#10B981' : '#9CA3AF', width: 16 }}>{ok ? '✓' : '✗'}</Text>
    <Text style={{ fontSize: 13, color: ok ? '#10B981' : '#6B7280' }}>{label}</Text>
  </View>
)

export default function ChangePasswordScreen({ navigation }: Props) {
  const [current, setCurrent] = useState('')
  const [newPw, setNewPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const rules = checkRules(newPw)
  const allPass = rules.length && rules.letter && rules.digit && rules.special
  const matches = newPw === confirm && confirm.length > 0
  const canSave = current.length > 0 && allPass && matches

  async function handleSave() {
    if (!canSave || saving) return
    setSaving(true)
    setError('')
    try {
      await api.profile.changePassword(current, newPw)
      toastShow('Пароль изменён')
      navigation.goBack()
    } catch (e: any) {
      if (e.status === 400) {
        setError('Неверный текущий пароль')
      } else {
        toastShow('Ошибка', e?.message)
      }
    } finally {
      setSaving(false)
    }
  }

  const PwField = ({ label, value, onChange, show, onToggle }: any) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.pwRow}>
        <TextInput style={[styles.input, { flex: 1, borderWidth: 0 }]} value={value} onChangeText={onChange} secureTextEntry={!show} autoCapitalize="none" placeholderTextColor="#9CA3AF" editable={!saving} />
        <TouchableOpacity onPress={onToggle} style={styles.eyeBtn}>
          <Text style={styles.eyeText}>{show ? '🙈' : '👁'}</Text>
        </TouchableOpacity>
      </View>
    </>
  )

  return (
    <SafeAreaView style={styles.container}>
      <LoadingOverlay visible={saving} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.header}>Сменить пароль</Text>
        <PwField label="Текущий пароль" value={current} onChange={setCurrent} show={showCurrent} onToggle={() => setShowCurrent(!showCurrent)} />
        {!!error && <Text style={styles.errorText}>{error}</Text>}
        <PwField label="Новый пароль" value={newPw} onChange={setNewPw} show={showNew} onToggle={() => setShowNew(!showNew)} />
        <View style={{ marginBottom: 16 }}>
          <RuleRow ok={rules.length} label="Не менее 8 символов" />
          <RuleRow ok={rules.letter} label="Хотя бы одна буква" />
          <RuleRow ok={rules.digit} label="Хотя бы одна цифра" />
          <RuleRow ok={rules.special} label="Хотя бы один спецсимвол" />
        </View>
        <Text style={styles.label}>Повторите новый пароль</Text>
        <View style={styles.pwRow}>
          <TextInput style={[styles.input, { flex: 1, borderWidth: 0 }]} value={confirm} onChangeText={setConfirm} secureTextEntry={!showNew} autoCapitalize="none" placeholderTextColor="#9CA3AF" editable={!saving} />
        </View>
        {confirm.length > 0 && !matches && <Text style={styles.errorText}>Пароли не совпадают</Text>}
        <TouchableOpacity style={[styles.btn, !canSave && styles.btnDisabled]} onPress={handleSave} disabled={!canSave || saving}>
          <Text style={styles.btnText}>Сохранить</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 24 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8, marginTop: 16 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16, color: '#111827' },
  pwRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingRight: 12, marginBottom: 4 },
  eyeBtn: { padding: 4 },
  eyeText: { fontSize: 18 },
  errorText: { color: '#EF4444', fontSize: 13, marginBottom: 8 },
  btn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 24 },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
