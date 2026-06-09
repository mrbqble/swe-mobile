import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'

type Props = NativeStackScreenProps<AuthStackParamList, 'RegisterStep2'>

function check(pw: string) {
  return {
    length: pw.length >= 8,
    letter: /[a-zA-Zа-яА-Я]/.test(pw),
    digit: /\d/.test(pw),
    special: /[^a-zA-Zа-яА-Я\d\s]/.test(pw),
  }
}

export default function RegisterStep2Screen({ route, navigation }: Props) {
  const { phone, country_code, step1Data } = route.params
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const rules = check(password)
  const allPass = rules.length && rules.letter && rules.digit && rules.special
  const matches = password === confirm && confirm.length > 0
  const canContinue = allPass && matches

  function handleNext() {
    if (!canContinue) return
    navigation.navigate('RegisterStep3', { phone, country_code, step1Data, password })
  }

  const RuleRow = ({ ok, label }: { ok: boolean; label: string }) => (
    <View style={styles.ruleRow}>
      <Text style={ok ? styles.ruleOk : styles.ruleFail}>{ok ? '✓' : '✗'}</Text>
      <Text style={[styles.ruleText, ok ? styles.ruleTextOk : styles.ruleTextFail]}>{label}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.progressRow}>
            <View style={styles.progressDot} />
            <View style={[styles.progressDot, styles.dotActive]} />
            <View style={styles.progressDot} />
            <Text style={styles.progressText}>2 / 3</Text>
          </View>

          <Text style={styles.header}>Придумайте пароль</Text>

          <Text style={styles.label}>Пароль</Text>
          <View style={styles.pwRow}>
            <TextInput
              style={[styles.input, { flex: 1, borderWidth: 0 }]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity onPress={() => setShowPw(!showPw)} style={styles.eyeBtn}>
              <Text style={styles.eyeText}>{showPw ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.rules}>
            <RuleRow ok={rules.length} label="Не менее 8 символов" />
            <RuleRow ok={rules.letter} label="Хотя бы одна буква" />
            <RuleRow ok={rules.digit} label="Хотя бы одна цифра" />
            <RuleRow ok={rules.special} label="Хотя бы один спецсимвол" />
          </View>

          <Text style={[styles.label, { marginTop: 16 }]}>Повторите пароль</Text>
          <View style={styles.pwRow}>
            <TextInput
              style={[styles.input, { flex: 1, borderWidth: 0 }]}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!showConfirm}
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
              <Text style={styles.eyeText}>{showConfirm ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
          {confirm.length > 0 && !matches && (
            <Text style={styles.errorText}>Пароли не совпадают</Text>
          )}

          <TouchableOpacity
            style={[styles.btn, !canContinue && styles.btnDisabled]}
            onPress={handleNext}
            disabled={!canContinue}
          >
            <Text style={styles.btnText}>Далее</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 24, paddingBottom: 40 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 24 },
  progressDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5E7EB' },
  dotActive: { backgroundColor: '#1A3C6E' },
  progressText: { marginLeft: 8, fontSize: 13, color: '#6B7280' },
  header: { fontSize: 24, fontWeight: '700', color: '#111827', marginBottom: 24 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  pwRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingRight: 12,
    marginBottom: 0,
  },
  eyeBtn: { padding: 4 },
  eyeText: { fontSize: 18 },
  rules: { marginTop: 12, gap: 6 },
  ruleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ruleOk: { fontSize: 14, color: '#10B981', width: 16 },
  ruleFail: { fontSize: 14, color: '#EF4444', width: 16 },
  ruleText: { fontSize: 13 },
  ruleTextOk: { color: '#10B981' },
  ruleTextFail: { color: '#6B7280' },
  errorText: { color: '#EF4444', fontSize: 13, marginTop: 6 },
  btn: {
    backgroundColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
