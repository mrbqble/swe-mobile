import React, { useEffect, useState, useRef, useCallback } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { CatalogStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { CartItem } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<CatalogStackParamList, 'Cart'>

function formatAmount(n: number) {
  return n.toLocaleString('ru-RU') + ' ₸'
}

function useCountdown(expiresAt: string | null) {
  const [remaining, setRemaining] = useState<number>(0)

  useEffect(() => {
    if (!expiresAt) return
    const tick = () => {
      const diff = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000))
      setRemaining(diff)
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [expiresAt])

  return remaining
}

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function CartScreen({ navigation }: Props) {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const expiredRef = useRef(false)

  const earliestExpiry = items.length > 0
    ? items.reduce((min, i) => (i.expires_at < min ? i.expires_at : min), items[0].expires_at)
    : null

  const countdown = useCountdown(earliestExpiry)

  useEffect(() => {
    if (countdown === 0 && items.length > 0 && !expiredRef.current) {
      expiredRef.current = true
      Alert.alert('Резерв истёк', 'Товары возвращены в наличие.')
      setItems([])
    }
  }, [countdown, items.length])

  useEffect(() => {
    api.cart.get()
      .then((res) => setItems(res.items ?? res ?? []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const debounceTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({})

  const updateQty = useCallback((productId: number, newCount: number) => {
    setItems((prev) => prev.map((i) => i.product_id === productId ? { ...i, blocks_count: newCount } : i))
    clearTimeout(debounceTimers.current[productId])
    debounceTimers.current[productId] = setTimeout(async () => {
      try {
        await api.cart.update(productId, newCount)
      } catch (e: any) {
        toastShow('Ошибка', e?.message)
      }
    }, 600)
  }, [])

  const removeItem = useCallback(async (productId: number) => {
    try {
      await api.cart.remove(productId)
      setItems((prev) => prev.filter((i) => i.product_id !== productId))
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    }
  }, [])

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#1A3C6E" size="large" />
      </SafeAreaView>
    )
  }

  const totalBlocks = items.reduce((sum, i) => sum + i.blocks_count, 0)
  const totalAmount = items.reduce((sum, i) => sum + i.blocks_count * i.unit_price, 0)

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="bag-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>Корзина пуста</Text>
          <TouchableOpacity style={styles.goToCatalogBtn} onPress={() => navigation.navigate('Catalog')}>
            <Text style={styles.goToCatalogText}>Перейти в каталог</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Reservation timer */}
      {earliestExpiry && countdown > 0 && (
        <View style={styles.timerBanner}>
          <Ionicons name="time-outline" size={16} color="#92400E" />
          <Text style={styles.timerText}>Резерв истекает через {formatCountdown(countdown)}</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scroll}>
        {items.map((item) => (
          <View key={item.product_id} style={styles.itemCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.product.name_ru}</Text>
              <Text style={styles.itemMeta}>Размер: {item.product.size} · {formatAmount(item.unit_price)} / бл.</Text>
            </View>
            <View style={styles.itemControls}>
              <View style={styles.qtyRow}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => {
                    if (item.blocks_count <= 1) {
                      removeItem(item.product_id)
                    } else {
                      updateQty(item.product_id, item.blocks_count - 1)
                    }
                  }}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{item.blocks_count}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQty(item.product_id, item.blocks_count + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.itemTotal}>{formatAmount(item.blocks_count * item.unit_price)}</Text>
              <TouchableOpacity onPress={() => removeItem(item.product_id)} style={styles.trashBtn}>
                <Ionicons name="trash-outline" size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.summary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Итого блоков</Text>
          <Text style={styles.summaryValue}>{totalBlocks}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Сумма</Text>
          <Text style={styles.summaryTotal}>{formatAmount(totalAmount)}</Text>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={() => navigation.navigate('OrderConfirm', { cartItems: items, totalAmount, totalBlocks })}
        >
          <Text style={styles.checkoutBtnText}>Оформить заказ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 16 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#6B7280' },
  goToCatalogBtn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24 },
  goToCatalogText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  timerBanner: { backgroundColor: '#FEF3C7', paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: '#FDE68A' },
  timerText: { color: '#92400E', fontWeight: '600', fontSize: 14 },
  scroll: { padding: 16, paddingBottom: 8 },
  itemCard: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E5E7EB', flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  itemName: { fontSize: 14, fontWeight: '600', color: '#111827', marginBottom: 4 },
  itemMeta: { fontSize: 12, color: '#9CA3AF' },
  itemControls: { alignItems: 'flex-end', gap: 6 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 16, color: '#111827', lineHeight: 18 },
  qtyValue: { fontSize: 15, fontWeight: '700', color: '#111827', minWidth: 20, textAlign: 'center' },
  itemTotal: { fontSize: 14, fontWeight: '700', color: '#111827' },
  trashBtn: { padding: 2 },
  summary: { backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E5E7EB', padding: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: '#6B7280' },
  summaryValue: { fontSize: 14, fontWeight: '600', color: '#111827' },
  summaryTotal: { fontSize: 18, fontWeight: '700', color: '#1A3C6E' },
  checkoutBtn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center', marginTop: 8 },
  checkoutBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
