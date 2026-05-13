import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { CatalogStackParamList } from '../../navigation/types'

type Props = NativeStackScreenProps<CatalogStackParamList, 'OrderSuccess'>

export default function OrderSuccessScreen({ route, navigation }: Props) {
  const { orderId, totalAmount } = route.params

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark" size={48} color="#10B981" />
        </View>
        <Text style={styles.title}>Заказ #{orderId} оформлен!</Text>
        <Text style={styles.subtitle}>
          Сумма: {totalAmount.toLocaleString('ru-RU')} ₸
        </Text>
        <Text style={styles.info}>Мы свяжемся с вами для подтверждения деталей заказа.</Text>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.homeBtn}
          onPress={() => navigation.navigate('Catalog')}
        >
          <Text style={styles.homeBtnText}>На главную</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'space-between' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  iconCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 18, fontWeight: '600', color: '#1A3C6E', marginBottom: 16 },
  info: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22 },
  footer: { padding: 24 },
  homeBtn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  homeBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
