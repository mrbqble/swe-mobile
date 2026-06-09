import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { saveTokens } from '../../api/token'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<AuthStackParamList, 'RegisterStep3'>

const CITIES = ['Алматы', 'Астана', 'Шымкент', 'Другой']

export default function RegisterStep3Screen({ route, navigation }: Props) {
  const { phone, country_code, step1Data, password } = route.params
  const [city, setCity] = useState('')
  const [showCities, setShowCities] = useState(false)
  const [refCode, setRefCode] = useState('')
  const [refError, setRefError] = useState('')
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)

  const canSubmit = city.length > 0 && refCode.trim().length > 0 && consent && !loading

  async function handleRegister() {
    if (!canSubmit) return
    setLoading(true)
    setRefError('')
    try {
      const res = await api.auth.register({
        phone,
        country_code,
        full_name: step1Data.full_name,
        date_of_birth: step1Data.date_of_birth,
        email: step1Data.email,
        password,
        confirm_password: password,
        city,
        ref_code: refCode.trim(),
        consent_version: '1.0',
      })
      await saveTokens(res.access_token, res.refresh_token)
      navigation.navigate('EmailConfirm', {
        tokens: { access_token: res.access_token, refresh_token: res.refresh_token, token_type: 'bearer' },
        user: res.user,
      })
    } catch (e: any) {
      const code = e?.code ?? ''
      if (code === 'REFCODE_NOT_FOUND' || (e.status === 400 && (e.body?.detail ?? '').toLowerCase().includes('referral'))) {
        setRefError('Такого кода нет. Уточните у пригласившего.')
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
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.progressRow}>
            <View style={styles.progressDot} />
            <View style={styles.progressDot} />
            <View style={[styles.progressDot, styles.dotActive]} />
            <Text style={styles.progressText}>3 / 3</Text>
          </View>

          <Text style={styles.header}>Завершение</Text>

          <Text style={styles.label}>Город *</Text>
          <TouchableOpacity
            style={styles.cityPicker}
            onPress={() => setShowCities(true)}
          >
            <Text style={city ? styles.cityText : styles.cityPlaceholder}>
              {city || 'Выберите город'}
            </Text>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>

          <Text style={[styles.label, { marginTop: 16 }]}>Код приглашения *</Text>
          <TextInput
            style={[styles.input, refError ? styles.inputError : null]}
            value={refCode}
            onChangeText={(t) => {
              setRefCode(t)
              setRefError('')
            }}
            placeholder="Введите код приглашения"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="characters"
          />
          {!!refError && <Text style={styles.errorText}>{refError}</Text>}

          <TouchableOpacity
            style={styles.consentRow}
            onPress={() => setConsent(!consent)}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
              {consent && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.consentText}>
              Я ознакомлен с офертой и политикой обработки данных
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, !canSubmit && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={!canSubmit}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Зарегистрироваться</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={showCities} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowCities(false)}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Выберите город</Text>
            <FlatList
              data={CITIES}
              keyExtractor={(c) => c}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => {
                    setCity(item)
                    setShowCities(false)
                  }}
                >
                  <Text style={styles.pickerItemText}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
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
  cityPicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  cityText: { fontSize: 16, color: '#111827' },
  cityPlaceholder: { fontSize: 16, color: '#9CA3AF' },
  chevron: { fontSize: 20, color: '#9CA3AF' },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  inputError: { borderColor: '#EF4444' },
  errorText: { color: '#EF4444', fontSize: 13, marginTop: 6 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 20 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 1,
  },
  checkboxChecked: { backgroundColor: '#1A3C6E', borderColor: '#1A3C6E' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  consentText: { flex: 1, fontSize: 14, color: '#374151', lineHeight: 20 },
  btn: {
    backgroundColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  pickerSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  pickerTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 16 },
  pickerItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  pickerItemText: { fontSize: 16, color: '#111827' },
})
