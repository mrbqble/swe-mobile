import React, { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<ProfileStackParamList, 'EditField'>

const CITIES = ['Алматы', 'Астана', 'Шымкент', 'Другой']

export default function EditFieldScreen({ route, navigation }: Props) {
  const { field, label, currentValue, type } = route.params
  const { updateUser, user } = useAuth()
  const [value, setValue] = useState(currentValue)
  const [showCities, setShowCities] = useState(false)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (saving) return
    setSaving(true)
    try {
      const updated = await api.user.update({ [field]: value })
      updateUser(updated ?? { ...user!, [field]: value })
      toastShow('Сохранено')
      navigation.goBack()
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      {type === 'city' ? (
        <TouchableOpacity style={styles.cityPicker} onPress={() => setShowCities(true)}>
          <Text style={value ? styles.cityText : styles.cityPlaceholder}>{value || 'Выберите город'}</Text>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ) : (
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          keyboardType={type === 'email' ? 'email-address' : 'default'}
          autoCapitalize={type === 'email' ? 'none' : 'sentences'}
          placeholderTextColor="#9CA3AF"
          autoFocus
        />
      )}

      <TouchableOpacity
        style={[styles.btn, (!value.trim() || saving) && styles.btnDisabled]}
        onPress={handleSave}
        disabled={!value.trim() || saving}
      >
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Сохранить</Text>}
      </TouchableOpacity>

      <Modal visible={showCities} transparent animationType="slide">
        <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={() => setShowCities(false)}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Выберите город</Text>
            <FlatList
              data={CITIES}
              keyExtractor={(c) => c}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.cityItem} onPress={() => { setValue(item); setShowCities(false) }}>
                  <Text style={styles.cityItemText}>{item}</Text>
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
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  label: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, fontSize: 16, color: '#111827', marginBottom: 24 },
  cityPicker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 14, marginBottom: 24 },
  cityText: { fontSize: 16, color: '#111827' },
  cityPlaceholder: { fontSize: 16, color: '#9CA3AF' },
  chevron: { fontSize: 20, color: '#9CA3AF' },
  btn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnDisabled: { backgroundColor: '#9CA3AF' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingBottom: 40 },
  sheetTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 16 },
  cityItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  cityItemText: { fontSize: 16, color: '#111827' },
})
