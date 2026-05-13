import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { Session } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'
import LoadingScreen from '../../components/LoadingScreen'
import EmptyState from '../../components/EmptyState'

type Props = NativeStackScreenProps<ProfileStackParamList, 'Sessions'>

export default function SessionsScreen({ navigation }: Props) {
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  async function fetchSessions() {
    const res = await api.profile.sessions()
    setSessions(res.items ?? res ?? [])
  }

  useEffect(() => {
    fetchSessions()
      .catch(() => {
        setLoadError(true)
        toastShow('Ошибка', 'Не удалось загрузить сессии')
      })
      .finally(() => setLoading(false))
  }, [])

  async function deleteSession(id: number) {
    setDeletingId(id)
    try {
      await api.profile.deleteSession(id)
      setSessions((prev) => prev.filter((s) => s.id !== id))
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setDeletingId(null)
    }
  }

  async function deleteAll() {
    const nonCurrent = sessions.filter((s) => !s.is_current)
    for (const s of nonCurrent) {
      try { await api.profile.deleteSession(s.id) } catch {}
    }
    setSessions((prev) => prev.filter((s) => s.is_current))
    toastShow('Завершены все прочие сессии')
  }

  if (loading) return <LoadingScreen />

  if (loadError) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState icon="alert-circle-outline" title="Не удалось загрузить сессии" subtitle="Проверьте соединение и попробуйте позже." />
      </SafeAreaView>
    )
  }

  if (sessions.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState icon="phone-portrait-outline" title="Нет активных сессий" />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {sessions.map((s) => (
          <View key={s.id} style={styles.card}>
            <View style={{ flex: 1 }}>
              {s.device_info && <Text style={styles.device}>{[s.device_info.model, s.device_info.os].filter(Boolean).join(' · ')}</Text>}
              {s.ip && <Text style={styles.meta}>IP: {s.ip}</Text>}
              <Text style={styles.meta}>Последняя активность: {new Date(s.last_used_at).toLocaleDateString('ru-RU')}</Text>
            </View>
            {s.is_current ? (
              <View style={styles.currentBadge}><Text style={styles.currentText}>Текущая</Text></View>
            ) : (
              <TouchableOpacity
                style={styles.endBtn}
                onPress={() => deleteSession(s.id)}
                disabled={deletingId === s.id}
              >
                {deletingId === s.id ? <ActivityIndicator size="small" color="#EF4444" /> : <Text style={styles.endBtnText}>Завершить</Text>}
              </TouchableOpacity>
            )}
          </View>
        ))}
        {sessions.filter((s) => !s.is_current).length > 1 && (
          <TouchableOpacity style={styles.endAllBtn} onPress={deleteAll}>
            <Text style={styles.endAllText}>Завершить все остальные</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB', flexDirection: 'row', alignItems: 'center', gap: 12 },
  device: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 2 },
  meta: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  currentBadge: { backgroundColor: '#D1FAE5', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  currentText: { color: '#065F46', fontSize: 12, fontWeight: '600' },
  endBtn: { borderWidth: 1, borderColor: '#EF4444', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  endBtnText: { color: '#EF4444', fontSize: 13, fontWeight: '600' },
  endAllBtn: { borderWidth: 1, borderColor: '#EF4444', borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  endAllText: { color: '#EF4444', fontWeight: '600', fontSize: 15 },
})
