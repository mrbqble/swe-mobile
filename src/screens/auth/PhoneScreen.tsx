import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<AuthStackParamList, 'Phone'>

const COUNTRIES = [
  { flag: '🇰🇿', code: '+7', digits: 10, label: 'Казахстан' },
  { flag: '🇰🇬', code: '+996', digits: 9, label: 'Кыргызстан' },
  { flag: '🇺🇿', code: '+998', digits: 9, label: 'Узбекистан' },
  { flag: '🇹🇯', code: '+992', digits: 9, label: 'Таджикистан' },
]

export default function PhoneScreen({ route, navigation }: Props) {
  const { mode } = route.params
  const [country, setCountry] = useState(COUNTRIES[0])
  const [phone, setPhone] = useState('')
  const [showPicker, setShowPicker] = useState(false)
  const [loading, setLoading] = useState(false)

  const isReady = phone.replace(/\D/g, '').length >= country.digits

  async function handleSend() {
    if (!isReady || loading) return
    const digits = phone.replace(/\D/g, '')
    const normalized = `${country.code}${digits}`
    setLoading(true)
    try {
      await api.auth.sendOtp(normalized, country.code, mode)
      navigation.navigate('Otp', { phone: normalized, country_code: country.code, mode })
    } catch (e: any) {
      toastShow('Ошибка', e?.message ?? 'Не удалось отправить код')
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
        <Text style={styles.header}>
          {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
        </Text>
        <Text style={styles.label}>Номер телефона</Text>
        <View style={styles.phoneRow}>
          <TouchableOpacity style={styles.countryBtn} onPress={() => setShowPicker(true)}>
            <Text style={styles.countryText}>{country.flag} {country.code}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.phoneInput}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder={'0'.repeat(country.digits)}
            placeholderTextColor="#9CA3AF"
            maxLength={country.digits + 4}
          />
        </View>
        <TouchableOpacity
          style={[styles.btn, (!isReady || loading) && styles.btnDisabled]}
          onPress={handleSend}
          disabled={!isReady || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Получить код</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>

      <Modal visible={showPicker} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPicker(false)}
        >
          <View style={styles.pickerSheet}>
            <Text style={styles.pickerTitle}>Выберите страну</Text>
            <FlatList
              data={COUNTRIES}
              keyExtractor={(c) => c.code}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => {
                    setCountry(item)
                    setPhone('')
                    setShowPicker(false)
                  }}
                >
                  <Text style={styles.pickerItemText}>
                    {item.flag}  {item.label}  {item.code}
                  </Text>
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
  inner: { flex: 1, paddingHorizontal: 24, paddingTop: 40 },
  header: { fontSize: 26, fontWeight: '700', color: '#111827', marginBottom: 32 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  phoneRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  countryBtn: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 14,
    justifyContent: 'center',
  },
  countryText: { fontSize: 16 },
  phoneInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#111827',
  },
  btn: {
    backgroundColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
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
