import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

export default function CatalogScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Каталог</Text>
      <Text style={styles.placeholder}>Скоро здесь появятся товары.</Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 20 },
  header: { fontSize: 22, fontWeight: '700', color: '#1A3C6E', marginBottom: 16 },
  placeholder: { fontSize: 15, color: '#6B7280' },
})
