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
import { AuthStackParamList, Step1Data } from '../../navigation/types'

type Props = NativeStackScreenProps<AuthStackParamList, 'RegisterStep1'>

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function calcAge(dob: string): number {
  const birth = new Date(dob)
  const now = new Date()
  let age = now.getFullYear() - birth.getFullYear()
  const m = now.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--
  return age
}

function defaultDob(): { day: string; month: string; year: string } {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 25)
  return {
    day: String(d.getDate()).padStart(2, '0'),
    month: String(d.getMonth() + 1).padStart(2, '0'),
    year: String(d.getFullYear()),
  }
}

export default function RegisterStep1Screen({ route, navigation }: Props) {
  const { phone } = route.params
  const def = defaultDob()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [day, setDay] = useState(def.day)
  const [month, setMonth] = useState(def.month)
  const [year, setYear] = useState(def.year)
  const [email, setEmail] = useState('')
  const [ageError, setAgeError] = useState('')

  const dob = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  const dobValid = /^\d{4}-\d{2}-\d{2}$/.test(dob) && !isNaN(new Date(dob).getTime())
  const emailValid = isValidEmail(email)
  const canContinue = firstName.trim().length > 0 && dobValid && emailValid && !ageError

  function handleNext() {
    if (!canContinue) return
    const age = calcAge(dob)
    if (age < 18) {
      setAgeError('Стать партнёром можно только с 18 лет.')
      return
    }
    setAgeError('')
    const step1Data: Step1Data = {
      first_name: firstName.trim(),
      last_name: lastName.trim() || undefined,
      dob,
      email: email.trim(),
    }
    navigation.navigate('RegisterStep2', { phone, step1Data })
  }

  function onDobChange(
    text: string,
    setter: (v: string) => void,
    maxLen: number,
    nextFocus?: () => void,
  ) {
    const digits = text.replace(/\D/g, '').slice(0, maxLen)
    setter(digits)
    if (digits.length === maxLen && nextFocus) nextFocus()
    setAgeError('')
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.progressRow}>
            <View style={[styles.progressDot, styles.dotActive]} />
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <Text style={styles.progressText}>1 / 3</Text>
          </View>

          <Text style={styles.header}>Личные данные</Text>

          <Text style={styles.label}>Имя *</Text>
          <TextInput
            style={styles.input}
            value={firstName}
            onChangeText={setFirstName}
            placeholder="Иван"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>Фамилия</Text>
          <TextInput
            style={styles.input}
            value={lastName}
            onChangeText={setLastName}
            placeholder="Иванов"
            placeholderTextColor="#9CA3AF"
          />

          <Text style={[styles.label, { marginTop: 16 }]}>Дата рождения *</Text>
          <View style={styles.dobRow}>
            <TextInput
              style={[styles.dobInput, { flex: 1 }]}
              value={day}
              onChangeText={(t) => onDobChange(t, setDay, 2)}
              keyboardType="number-pad"
              placeholder="ДД"
              placeholderTextColor="#9CA3AF"
              maxLength={2}
            />
            <Text style={styles.dobSep}>/</Text>
            <TextInput
              style={[styles.dobInput, { flex: 1 }]}
              value={month}
              onChangeText={(t) => onDobChange(t, setMonth, 2)}
              keyboardType="number-pad"
              placeholder="ММ"
              placeholderTextColor="#9CA3AF"
              maxLength={2}
            />
            <Text style={styles.dobSep}>/</Text>
            <TextInput
              style={[styles.dobInput, { flex: 2 }]}
              value={year}
              onChangeText={(t) => onDobChange(t, setYear, 4)}
              keyboardType="number-pad"
              placeholder="ГГГГ"
              placeholderTextColor="#9CA3AF"
              maxLength={4}
            />
          </View>
          {!!ageError && <Text style={styles.errorText}>{ageError}</Text>}

          <Text style={[styles.label, { marginTop: 16 }]}>Email *</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="example@mail.com"
            placeholderTextColor="#9CA3AF"
          />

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
  dobRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dobInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
    textAlign: 'center',
  },
  dobSep: { fontSize: 18, color: '#9CA3AF' },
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
