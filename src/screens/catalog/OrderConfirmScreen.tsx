import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { CatalogStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { IpToo, CartItem } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<CatalogStackParamList, 'OrderConfirm'>

type PayMethod = 'kaspi' | 'cash' | 'invoice'
type DeliveryMethod = 'pickup' | 'courier'

function formatAmount(n: number) {
  return n.toLocaleString('ru-RU') + ' ₸'
}

export default function OrderConfirmScreen({ route, navigation }: Props) {
  const { cartItems, totalAmount, totalBlocks } = route.params
  const [payMethod, setPayMethod] = useState<PayMethod>('kaspi')
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup')
  const [ipToo, setIpToo] = useState<IpToo | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.ipToo.get().then(setIpToo).catch(() => {})
  }, [])

  const invoiceEnabled = ipToo?.status === 'verified'

  async function handleConfirm() {
    if (submitting) return
    setSubmitting(true)
    const idempotencyKey = Math.random().toString(36).slice(2) + Date.now()
    try {
      const order = await api.orders.create(idempotencyKey)
      const orderId = order.id ?? order.order_id
      const payRes = await api.payment.initiate(orderId, payMethod)
      if (payMethod === 'kaspi' && payRes?.payment_url) {
        await Linking.openURL(payRes.payment_url)
      }
      navigation.replace('OrderSuccess', { orderId, totalAmount })
    } catch (e: any) {
      toastShow('Ошибка оформления', e?.message ?? 'Попробуйте ещё раз')
    } finally {
      setSubmitting(false)
    }
  }

  const PayOption = ({ value, label, sub }: { value: PayMethod; label: string; sub?: string }) => (
    <TouchableOpacity
      style={[styles.radioRow, payMethod === value && styles.radioSelected]}
      onPress={() => !(!invoiceEnabled && value === 'invoice') && setPayMethod(value)}
      disabled={!invoiceEnabled && value === 'invoice'}
    >
      <View style={[styles.radioCircle, payMethod === value && styles.radioCircleActive]} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.radioLabel, !invoiceEnabled && value === 'invoice' && styles.radioDisabled]}>{label}</Text>
        {sub && <Text style={styles.radioSub}>{sub}</Text>}
      </View>
    </TouchableOpacity>
  )

  const DeliveryOption = ({ value, label, sub }: { value: DeliveryMethod; label: string; sub?: string }) => (
    <TouchableOpacity
      style={[styles.radioRow, deliveryMethod === value && styles.radioSelected]}
      onPress={() => setDeliveryMethod(value)}
    >
      <View style={[styles.radioCircle, deliveryMethod === value && styles.radioCircleActive]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.radioLabel}>{label}</Text>
        {sub && <Text style={styles.radioSub}>{sub}</Text>}
      </View>
    </TouchableOpacity>
  )

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sectionTitle}>Товары</Text>
        {cartItems.map((item: CartItem) => (
          <View key={item.product_id} style={styles.itemRow}>
            <Text style={styles.itemName} numberOfLines={1}>{item.product.name_ru} ({item.product.size})</Text>
            <Text style={styles.itemQty}>{item.blocks_count} бл. · {formatAmount(item.blocks_count * item.unit_price)}</Text>
          </View>
        ))}

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Итого</Text>
          <Text style={styles.totalValue}>{formatAmount(totalAmount)}</Text>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Способ оплаты</Text>
        <PayOption value="kaspi" label="Kaspi (онлайн)" />
        <PayOption value="cash" label="Наличными при получении" />
        <PayOption
          value="invoice"
          label="По счёту (invoice)"
          sub={!invoiceEnabled ? 'Требуется привязка ИП/ТОО' : undefined}
        />

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Способ доставки</Text>
        <DeliveryOption value="pickup" label="Самовывоз (Алматы)" sub="Бесплатно" />
        <DeliveryOption value="courier" label="Доставка курьером (Алматы)" sub="Стоимость уточняется" />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.confirmBtn, submitting && styles.confirmBtnDisabled]}
          onPress={handleConfirm}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.confirmBtnText}>Подтвердить заказ</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scroll: { padding: 20, paddingBottom: 100 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 12 },
  itemRow: { marginBottom: 8 },
  itemName: { fontSize: 14, color: '#374151', fontWeight: '500' },
  itemQty: { fontSize: 13, color: '#9CA3AF' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  totalLabel: { fontSize: 16, fontWeight: '600', color: '#111827' },
  totalValue: { fontSize: 20, fontWeight: '800', color: '#1A3C6E' },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 8 },
  radioSelected: { borderColor: '#1A3C6E', backgroundColor: '#EFF6FF' },
  radioCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#D1D5DB' },
  radioCircleActive: { borderColor: '#1A3C6E', backgroundColor: '#1A3C6E' },
  radioLabel: { fontSize: 14, fontWeight: '500', color: '#111827' },
  radioDisabled: { color: '#9CA3AF' },
  radioSub: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E5E7EB', padding: 16 },
  confirmBtn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  confirmBtnDisabled: { backgroundColor: '#9CA3AF' },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
