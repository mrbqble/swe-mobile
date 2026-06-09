import React, { useEffect, useState, useCallback } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Share,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { HomeStackParamList } from '../../navigation/types'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { t } from '../../utils/t'
import { api } from '../../api'
import { Order } from '../../helpers/types'
import { toastShow } from '../../helpers/toast'
import EmptyState from '../../components/EmptyState'

type Props = NativeStackScreenProps<HomeStackParamList, 'Home'>

const TIER_LABELS: Record<string, string> = {
  partner: 'Партнёр',
  expert: 'Эксперт',
  leader: 'Лидер',
  top_partner: 'Топ Партнёр',
}

const STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  paid: '#3B82F6',
  processing: '#8B5CF6',
  shipped: '#6366F1',
  delivered: '#10B981',
  cancelled: '#EF4444',
}

const STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидает',
  paid: 'Оплачен',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
}

function formatAmount(n: number | undefined | null) {
  return (n ?? 0).toLocaleString('ru-RU') + ' ₸'
}

export default function HomeScreen({ navigation }: Props) {
  const { user } = useAuth()
  const { language } = useLanguage()
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  useEffect(() => {
    api.orders.list({ limit: 3 })
      .then((res) => setOrders(res.items ?? res.data ?? res ?? []))
      .catch(() => {})
      .finally(() => setOrdersLoading(false))
  }, [])

  const copyRefCode = useCallback(async () => {
    if (!user) return
    await Clipboard.setStringAsync(user.ref_code)
    toastShow(t('copy', language), user.ref_code)
  }, [user, language])

  const shareRefCode = useCallback(async () => {
    if (!user) return
    await Share.share({ message: `Присоединяйтесь к iCare по моему коду: ${user.ref_code}` })
  }, [user])

  if (!user) return null

  const tierLabel = TIER_LABELS[user.status_tier] ?? user.status_tier
  const nextTierLabel = user.status_tier === 'partner' ? 'Эксперт'
    : user.status_tier === 'expert' ? 'Лидер'
    : user.status_tier === 'leader' ? 'Топ Партнёр'
    : null

  const initials = [user.first_name, user.last_name]
    .filter(Boolean)
    .map((n) => n![0].toUpperCase())
    .join('')

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Email confirmation banner */}
        {!user.email_confirmed && user.email && (
          <TouchableOpacity
            style={styles.emailBanner}
            onPress={() => toastShow('Подтверждение', 'Перейдите в Профиль → Email для подтверждения')}
          >
            <Text style={styles.emailBannerText}>
              Подтвердите email {user.email}
            </Text>
            <Text style={styles.emailBannerLink}>Подтвердить →</Text>
          </TouchableOpacity>
        )}

        {/* Header */}
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>{t('greeting', language)}, {user.first_name}! 👋</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '?'}</Text>
          </View>
        </View>

        {/* Status card */}
        <View style={styles.statusCard}>
          <Text style={styles.tierLabel}>{tierLabel}</Text>
          <Text style={styles.teamVolume}>Объём команды: {(user.team_volume ?? 0).toLocaleString('ru-RU')} блоков</Text>
          {nextTierLabel && (
            <View style={styles.progressSection}>
              <Text style={styles.nextTier}>Следующий уровень: {nextTierLabel}</Text>
              <View style={styles.progressTrack}>
                <View style={styles.progressFill} />
              </View>
            </View>
          )}
        </View>

        {/* Referral code card */}
        <View style={styles.refCard}>
          <Text style={styles.refLabel}>{t('yourRefCode', language)}</Text>
          <Text style={styles.refCode}>{user.ref_code}</Text>
          <View style={styles.refButtons}>
            <TouchableOpacity style={styles.refBtn} onPress={copyRefCode}>
              <Text style={styles.refBtnText}>{t('copy', language)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.refBtn, styles.refBtnSecondary]} onPress={shareRefCode}>
              <Text style={[styles.refBtnText, styles.refBtnTextSecondary]}>{t('share', language)}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Recent orders */}
        <Text style={styles.sectionTitle}>{t('recentOrders', language)}</Text>
        {ordersLoading ? (
          <ActivityIndicator color="#1A3C6E" style={{ marginTop: 16 }} />
        ) : orders.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title={t('noOrders', language)}
            subtitle="Перейдите в каталог, чтобы сделать первый заказ."
          />
        ) : (
          orders.map((order) => {
            const statusColor = STATUS_COLORS[order.status] ?? '#6B7280'
            const statusLabel = STATUS_LABELS[order.status] ?? order.status
            return (
              <TouchableOpacity
                key={order.id}
                style={styles.orderRow}
                onPress={() => navigation.navigate('OrderDetail', { orderId: order.id })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.orderNum}>Заказ #{order.id}</Text>
                  <Text style={styles.orderDate}>
                    {new Date(order.created_at).toLocaleDateString('ru-RU')}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>{statusLabel}</Text>
                  </View>
                  <Text style={styles.orderAmount}>{formatAmount(order.total_amount)}</Text>
                </View>
              </TouchableOpacity>
            )
          })
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 20, paddingBottom: 32 },
  emailBanner: {
    backgroundColor: '#FEFCE8',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emailBannerText: { fontSize: 13, color: '#92400E', flex: 1 },
  emailBannerLink: { fontSize: 13, color: '#B45309', fontWeight: '600', marginLeft: 8 },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 22, fontWeight: '700', color: '#111827' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1A3C6E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  statusCard: {
    backgroundColor: '#1A3C6E',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  tierLabel: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 6 },
  teamVolume: { fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  progressSection: { marginTop: 14 },
  nextTier: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 6 },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2 },
  progressFill: { height: 4, width: '0%', backgroundColor: '#fff', borderRadius: 2 },
  refCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
    marginBottom: 24,
  },
  refLabel: { fontSize: 13, color: '#6B7280', marginBottom: 6 },
  refCode: { fontSize: 28, fontWeight: '800', color: '#1A3C6E', letterSpacing: 2, marginBottom: 16 },
  refButtons: { flexDirection: 'row', gap: 10 },
  refBtn: {
    flex: 1,
    backgroundColor: '#1A3C6E',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  refBtnSecondary: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#1A3C6E' },
  refBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  refBtnTextSecondary: { color: '#1A3C6E' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#111827', marginBottom: 12 },
  orderRow: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  orderNum: { fontSize: 15, fontWeight: '600', color: '#111827' },
  orderDate: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  statusBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 12, fontWeight: '600' },
  orderAmount: { fontSize: 14, fontWeight: '700', color: '#111827' },
})
