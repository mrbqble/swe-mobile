import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../context/AuthContext'

export default function HomeScreen() {
  const { user } = useAuth()

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Главная</Text>
      {user && (
        <View style={styles.badge}>
          <Text style={styles.name}>{user.first_name}</Text>
          <Text style={styles.tier}>{user.status_tier}</Text>
        </View>
      )}
      <Text style={styles.placeholder}>Скоро здесь появится ваш дашборд.</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#1A3C6E', marginBottom: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  name: { fontSize: 16, fontWeight: '600', color: '#111827' },
  tier: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1A3C6E',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  placeholder: { fontSize: 15, color: '#6B7280' },
})
