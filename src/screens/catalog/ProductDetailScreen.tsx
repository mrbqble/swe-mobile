import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { CatalogStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { Product } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<CatalogStackParamList, 'ProductDetail'>

const SIZE_COLORS: Record<string, string> = {
  NB: '#FDE68A', S: '#BBF7D0', M: '#BFDBFE', L: '#DDD6FE', XL: '#FECACA', XXL: '#FED7AA',
}

export default function ProductDetailScreen({ route, navigation }: Props) {
  const { productId } = route.params
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    api.products.get(productId)
      .then(setProduct)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [productId])

  async function addToCart() {
    if (!product || adding) return
    setAdding(true)
    try {
      await api.cart.add(product.id, count)
      toastShow('Добавлено в корзину')
      navigation.goBack()
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#1A3C6E" size="large" />
      </SafeAreaView>
    )
  }

  if (!product) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.emptyText}>Товар не найден</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {product.image_url ? (
          <Image source={{ uri: product.image_url }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="image-outline" size={64} color="#D1D5DB" />
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View style={[styles.sizeBadge, { backgroundColor: SIZE_COLORS[product.size] ?? '#E5E7EB' }]}>
              <Text style={styles.sizeText}>{product.size}</Text>
            </View>
            {product.available_qty === 0 ? (
              <Text style={styles.outOfStock}>Нет в наличии</Text>
            ) : (
              <Text style={styles.inStock}>В наличии: {product.available_qty} бл.</Text>
            )}
          </View>

          <Text style={styles.name}>{product.name_ru}</Text>
          <Text style={styles.price}>{product.price.toLocaleString('ru-RU')} ₸ / блок</Text>
          <Text style={styles.meta}>Размер: {product.size} · SKU: {product.sku}</Text>

          {product.available_qty > 0 && (
            <View style={styles.qtyRow}>
              <Text style={styles.qtyLabel}>Количество блоков</Text>
              <View style={styles.qtyControl}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setCount((c) => Math.max(1, c - 1))}
                >
                  <Text style={styles.qtyBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{count}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => setCount((c) => Math.min(product.available_qty, c + 1))}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.footerMeta}>{count} блок{count > 1 ? 'а' : ''}</Text>
          <Text style={styles.footerTotal}>{(product.price * count).toLocaleString('ru-RU')} ₸</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, (product.available_qty === 0 || adding) && styles.addBtnDisabled]}
          disabled={product.available_qty === 0 || adding}
          onPress={addToCart}
        >
          {adding ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.addBtnText}>Добавить в корзину</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  image: { width: '100%', height: 280 },
  imagePlaceholder: { width: '100%', height: 280, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingBottom: 100 },
  content: { padding: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sizeBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 },
  sizeText: { fontSize: 13, fontWeight: '700', color: '#374151' },
  outOfStock: { fontSize: 13, color: '#EF4444', fontWeight: '600' },
  inStock: { fontSize: 13, color: '#10B981', fontWeight: '600' },
  name: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 8 },
  price: { fontSize: 20, fontWeight: '700', color: '#1A3C6E', marginBottom: 8 },
  meta: { fontSize: 13, color: '#9CA3AF', marginBottom: 24 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  qtyLabel: { fontSize: 15, color: '#374151', fontWeight: '500' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' },
  qtyBtnText: { fontSize: 20, color: '#111827', lineHeight: 22 },
  qtyValue: { fontSize: 18, fontWeight: '700', color: '#111827', minWidth: 24, textAlign: 'center' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E5E7EB', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footerMeta: { fontSize: 12, color: '#9CA3AF' },
  footerTotal: { fontSize: 18, fontWeight: '700', color: '#111827' },
  addBtn: { flex: 2, backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 14, alignItems: 'center' },
  addBtnDisabled: { backgroundColor: '#D1D5DB' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  emptyText: { color: '#6B7280', fontSize: 15 },
})
