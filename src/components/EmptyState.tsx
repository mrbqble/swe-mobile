import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type Props = {
  icon?: keyof typeof Ionicons.glyphMap
  title: string
  subtitle?: string
  action?: { label: string; onPress: () => void }
}

export default function EmptyState({ icon, title, subtitle, action }: Props) {
  return (
    <View style={styles.container}>
      {icon && <Ionicons name={icon} size={48} color="#D1D5DB" style={styles.icon} />}
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      {action && (
        <TouchableOpacity style={styles.actionBtn} onPress={action.onPress}>
          <Text style={styles.actionText}>{action.label}</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  icon: { marginBottom: 16 },
  title: { fontSize: 16, fontWeight: '600', color: '#6B7280', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', lineHeight: 20, marginBottom: 16 },
  actionBtn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  actionText: { color: '#fff', fontWeight: '600', fontSize: 15 },
})
