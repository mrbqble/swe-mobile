import React, { useEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { HomeStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { Order } from '../../helpers/types'

type Props = NativeStackScreenProps<HomeStackParamList, 'OrderDetail'>

const STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  paid: '#3B82F6',
  processing: '#8B5CF6',
  shipped: '#6366F1',
  delivered: '#10B981',
  cancelled: '#EF4444',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидает оплаты',
  paid: 'Оплачен',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
}

function formatAmount(n: number) {
  return n.toLocaleString('ru-RU') + ' ₸'
}

export default function OrderDetailScreen({ route, navigation }: Props) {
  const { orderId } = route.params
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    navigation.setOptions({ title: `Заказ #${orderId}` })
    api.orders.get(orderId)
      .then(setOrder)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [orderId])

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#1A3C6E" />
      </SafeAreaView>
    )
  }

  if (!order) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.emptyText}>Заказ не найден</Text>
      </SafeAreaView>
    )
  }

  const statusColor = STATUS_COLORS[order.status] ?? '#6B7280'
  const statusLabel = STATUS_LABELS[order.status] ?? order.status

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.orderNum}>Заказ #{order.id}</Text>
          <View style={[styles.badge, { backgroundColor: statusColor + '22' }]}>
            <Text style={[styles.badgeText, { color: statusColor }]}>{statusLabel}</Text>
          </View>
        </View>
        <Text style={styles.date}>{new Date(order.created_at).toLocaleDateString('ru-RU')}</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Товары</Text>
          {order.items.map((item, i) => (
            <View key={i} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.product_name}</Text>
                <Text style={styles.itemMeta}>Размер: {item.size} · {item.blocks_count} бл.</Text>
              </View>
              <Text style={styles.itemPrice}>{formatAmount(item.unit_price * item.blocks_count)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Итого блоков</Text>
          <Text style={styles.summaryValue}>{order.total_blocks}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Сумма</Text>
          <Text style={[styles.summaryValue, styles.totalAmount]}>{formatAmount(order.total_amount)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Оплата</Text>
          <Text style={styles.summaryValue}>{order.payment_method}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Доставка</Text>
          <Text style={styles.summaryValue}>{order.delivery_method}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  scroll: { padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  orderNum: { fontSize: 20, fontWeight: '700', color: '#111827' },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: '600' },
  date: { fontSize: 13, color: '#9CA3AF', marginBottom: 20 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1A3C6E', marginBottom: 12 },
  itemRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  itemName: { fontSize: 14, color: '#111827', fontWeight: '500' },
  itemMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  itemPrice: { fontSize: 14, color: '#111827', fontWeight: '600' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  summaryLabel: { fontSize: 14, color: '#6B7280' },
  summaryValue: { fontSize: 14, color: '#111827', fontWeight: '500' },
  totalAmount: { color: '#1A3C6E', fontWeight: '700', fontSize: 16 },
  emptyText: { color: '#6B7280', fontSize: 15 },
})
