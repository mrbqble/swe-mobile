import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../context/AuthContext'

export default function ProfileScreen() {
  const { user, logout } = useAuth()

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Профиль</Text>
      {user && (
        <View style={styles.info}>
          <Text style={styles.label}>Телефон</Text>
          <Text style={styles.value}>{user.phone}</Text>
          <Text style={[styles.label, { marginTop: 12 }]}>Реф. код</Text>
          <Text style={styles.value}>{user.ref_code}</Text>
        </View>
      )}
      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Выйти</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#1A3C6E', marginBottom: 20 },
  info: { marginBottom: 32 },
  label: { fontSize: 12, color: '#9CA3AF', marginBottom: 2 },
  value: { fontSize: 16, color: '#111827', fontWeight: '500' },
  logoutBtn: {
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: { color: '#EF4444', fontWeight: '600', fontSize: 15 },
})
