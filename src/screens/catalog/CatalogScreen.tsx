import React, { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  FlatList,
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
import { Product, CartItem } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'

type Props = NativeStackScreenProps<CatalogStackParamList, 'Catalog'>

const SIZE_COLORS: Record<string, string> = {
  NB: '#FDE68A', S: '#BBF7D0', M: '#BFDBFE', L: '#DDD6FE', XL: '#FECACA', XXL: '#FED7AA',
}

function formatPrice(n: number) {
  return n.toLocaleString('ru-RU')
}

export default function CatalogScreen({ navigation }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [addingId, setAddingId] = useState<number | null>(null)

  useEffect(() => {
    Promise.all([
      api.products.list(),
      api.cart.get(),
    ])
      .then(([prodRes, cartRes]) => {
        setProducts(prodRes.items ?? prodRes.data ?? prodRes ?? [])
        setCartItems(cartRes.items ?? cartRes ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const cartCount = cartItems.reduce((sum, i) => sum + i.blocks_count, 0)
  const cartProductIds = new Set(cartItems.map((i) => i.product_id))

  const addToCart = useCallback(async (product: Product) => {
    if (cartProductIds.has(product.id)) {
      toastShow('Уже в корзине', 'Откройте корзину для изменения.')
      return
    }
    setAddingId(product.id)
    try {
      await api.cart.add(product.id, 1)
      const updated = await api.cart.get()
      setCartItems(updated.items ?? updated ?? [])
      toastShow('Добавлено в корзину')
    } catch (e: any) {
      toastShow('Ошибка', e?.message)
    } finally {
      setAddingId(null)
    }
  }, [cartProductIds])

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator color="#1A3C6E" size="large" />
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Каталог</Text>
        <TouchableOpacity style={styles.cartBtn} onPress={() => navigation.navigate('Cart')}>
          <Ionicons name="bag-outline" size={24} color="#1A3C6E" />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        keyExtractor={(p) => String(p.id)}
        numColumns={2}
        contentContainerStyle={styles.grid}
        columnWrapperStyle={styles.row}
        renderItem={({ item: product }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
            activeOpacity={0.85}
          >
            {product.image_url ? (
              <Image source={{ uri: product.image_url }} style={styles.productImage} resizeMode="cover" />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Ionicons name="image-outline" size={32} color="#D1D5DB" />
              </View>
            )}
            <View style={[styles.sizeBadge, { backgroundColor: SIZE_COLORS[product.size] ?? '#E5E7EB' }]}>
              <Text style={styles.sizeText}>{product.size}</Text>
            </View>
            <Text style={styles.productName} numberOfLines={2}>{product.name_ru}</Text>
            <Text style={styles.productPrice}>{formatPrice(product.price)} ₸ / блок</Text>
            {product.available_qty === 0 ? (
              <Text style={styles.outOfStock}>Нет в наличии</Text>
            ) : (
              <Text style={styles.inStock}>В наличии: {product.available_qty} бл.</Text>
            )}
            <TouchableOpacity
              style={[styles.addBtn, (product.available_qty === 0 || addingId === product.id) && styles.addBtnDisabled]}
              disabled={product.available_qty === 0 || addingId === product.id}
              onPress={() => addToCart(product)}
            >
              {addingId === product.id ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.addBtnText}>В корзину</Text>
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Товары скоро появятся.</Text>}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', color: '#1A3C6E' },
  cartBtn: { padding: 4, position: 'relative' },
  cartBadge: { position: 'absolute', top: -2, right: -2, backgroundColor: '#EF4444', borderRadius: 8, minWidth: 16, height: 16, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3 },
  cartBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  grid: { padding: 10, paddingBottom: 24 },
  row: { justifyContent: 'space-between' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    width: '48.5%',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productImage: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
  imagePlaceholder: { width: '100%', height: 120, backgroundColor: '#F3F4F6', borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  sizeBadge: { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 6 },
  sizeText: { fontSize: 11, fontWeight: '700', color: '#374151' },
  productName: { fontSize: 13, fontWeight: '600', color: '#111827', marginBottom: 4, lineHeight: 18 },
  productPrice: { fontSize: 14, fontWeight: '700', color: '#1A3C6E', marginBottom: 4 },
  outOfStock: { fontSize: 12, color: '#EF4444', marginBottom: 8 },
  inStock: { fontSize: 12, color: '#10B981', marginBottom: 8 },
  addBtn: { backgroundColor: '#1A3C6E', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  addBtnDisabled: { backgroundColor: '#D1D5DB' },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  emptyText: { textAlign: 'center', color: '#9CA3AF', marginTop: 40 },
})
