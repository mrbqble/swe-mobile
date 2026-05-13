import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Pressable,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { ProfileStackParamList } from '../../navigation/types'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { api } from '../../api'
import { IpToo } from '../../helpers/types'

type Props = NativeStackScreenProps<ProfileStackParamList, 'Profile'>

const TIER_LABELS: Record<string, string> = {
  partner: 'Партнёр', expert: 'Эксперт', leader: 'Лидер', top_partner: 'Топ Партнёр',
}

function Row({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value || '—'}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
    </TouchableOpacity>
  )
}

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>
}

export default function ProfileScreen({ navigation }: Props) {
  const { user, logout } = useAuth()
  const { language, setLanguage } = useLanguage()
  const [ipToo, setIpToo] = useState<IpToo | null | undefined>(undefined)
  const [showLangModal, setShowLangModal] = useState(false)

  const LANG_LABELS: Record<'ru' | 'kz', string> = { ru: 'Русский', kz: 'Қазақша' }

  useEffect(() => {
    api.ipToo.get().then(setIpToo).catch(() => setIpToo(null))
  }, [])

  if (!user) return null

  const initials = [user.first_name, user.last_name]
    .filter(Boolean).map((n) => n![0].toUpperCase()).join('')

  const tierLabel = TIER_LABELS[user.status_tier] ?? user.status_tier

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>

        {/* Header */}
        <View style={styles.profileHeader}>
          <TouchableOpacity style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '?'}</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.fullName}>
              {[user.first_name, user.last_name].filter(Boolean).join(' ')}
            </Text>
            <Text style={styles.refCodeSmall}>{user.ref_code}</Text>
          </View>
          <View style={styles.tierBadge}>
            <Text style={styles.tierBadgeText}>{tierLabel}</Text>
          </View>
        </View>

        {/* Personal data */}
        <SectionHeader title="Личные данные" />
        <View style={styles.section}>
          <Row label="Имя" value={user.first_name} onPress={() => navigation.navigate('EditField', { field: 'first_name', label: 'Имя', currentValue: user.first_name, type: 'text' })} />
          <Row label="Фамилия" value={user.last_name ?? ''} onPress={() => navigation.navigate('EditField', { field: 'last_name', label: 'Фамилия', currentValue: user.last_name ?? '', type: 'text' })} />
          <Row label="Отчество" value={user.patronymic ?? ''} onPress={() => navigation.navigate('EditField', { field: 'patronymic', label: 'Отчество', currentValue: user.patronymic ?? '', type: 'text' })} />
          <Row label="Дата рождения" value={user.dob} onPress={() => navigation.navigate('EditField', { field: 'dob', label: 'Дата рождения', currentValue: user.dob, type: 'date' })} />
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('EditField', { field: 'email', label: 'Email', currentValue: user.email ?? '', type: 'email' })}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Email</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.rowValue}>{user.email || '—'}</Text>
                {!user.email_confirmed && user.email && (
                  <View style={styles.unconfirmedBadge}>
                    <Text style={styles.unconfirmedText}>Не подтверждён</Text>
                  </View>
                )}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <Row label="Город" value={user.city} onPress={() => navigation.navigate('EditField', { field: 'city', label: 'Город', currentValue: user.city, type: 'city' })} />
        </View>

        {/* Referral code */}
        <SectionHeader title="Реферальный код" />
        <View style={styles.section}>
          <View style={styles.refRow}>
            <Text style={styles.refCode}>{user.ref_code}</Text>
            {!user.ref_code_changed ? (
              <TouchableOpacity style={styles.changeRefBtn} onPress={() => navigation.navigate('ChangeRefCode')}>
                <Text style={styles.changeRefText}>Изменить код</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.refChangedNote}>Код был изменён (1/1 изменений использовано)</Text>
            )}
          </View>
        </View>

        {/* IP/TOO */}
        <SectionHeader title="ИП / ТОО" />
        <View style={styles.section}>
          {ipToo === undefined ? (
            <ActivityIndicator color="#1A3C6E" style={{ margin: 16 }} />
          ) : ipToo === null ? (
            <View style={styles.ipRow}>
              <Text style={styles.ipNull}>ИП/ТОО не привязан</Text>
              <TouchableOpacity style={styles.bindBtn} onPress={() => navigation.navigate('IpToo')}>
                <Text style={styles.bindBtnText}>Привязать</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.ipCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ipBin}>{ipToo.iin_bin}</Text>
                {ipToo.name && <Text style={styles.ipName}>{ipToo.name}</Text>}
              </View>
              <View style={[styles.ipBadge, {
                backgroundColor: ipToo.status === 'verified' ? '#D1FAE5' : ipToo.status === 'pending' ? '#FEF3C7' : '#FEE2E2'
              }]}>
                <Text style={[styles.ipBadgeText, {
                  color: ipToo.status === 'verified' ? '#065F46' : ipToo.status === 'pending' ? '#92400E' : '#991B1B'
                }]}>
                  {ipToo.status === 'verified' ? 'Подтверждено ✓' : ipToo.status === 'pending' ? 'На проверке' : 'Отклонено'}
                </Text>
              </View>
            </View>
          )}
          {ipToo?.status === 'rejected' && (
            <>
              {ipToo.rejection_reason && <Text style={styles.rejectReason}>{ipToo.rejection_reason}</Text>}
              <TouchableOpacity style={styles.bindBtn} onPress={() => navigation.navigate('IpToo')}>
                <Text style={styles.bindBtnText}>Привязать снова</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Settings */}
        <SectionHeader title="Настройки" />
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={() => setShowLangModal(true)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Язык</Text>
              <Text style={styles.rowValue}>{LANG_LABELS[language]}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Security */}
        <SectionHeader title="Безопасность" />
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('ChangePassword')}>
            <Text style={styles.actionText}>Сменить пароль</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('Sessions')}>
            <Text style={styles.actionText}>Активные сессии</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.row} onPress={logout}>
            <Text style={[styles.actionText, { color: '#EF4444' }]}>Выйти</Text>
          </TouchableOpacity>
        </View>

        {/* Danger zone */}
        <SectionHeader title="Удаление аккаунта" />
        <View style={styles.section}>
          <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('DeleteAccount')}>
            <Text style={[styles.actionText, { color: '#EF4444' }]}>Удалить аккаунт</Text>
            <Ionicons name="chevron-forward" size={18} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Language picker modal */}
      <Modal
        visible={showLangModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLangModal(false)}
      >
        {/*
          Two-layer layout:
          1. Backdrop Pressable (absoluteFill, rendered first → lower z-index)
             — closes the modal when tapped outside the sheet.
          2. Sheet View (normal flow, rendered after → higher z-index)
             — captures all its own touches, never lets them reach the backdrop.
        */}
        <View style={styles.modalRoot}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowLangModal(false)} />
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Язык / Тіл</Text>
            {(['ru', 'kz'] as const).map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[styles.modalOption, language === lang && styles.modalOptionActive]}
                onPress={() => { setLanguage(lang); setShowLangModal(false) }}
              >
                <Text style={[styles.modalOptionText, language === lang && styles.modalOptionTextActive]}>
                  {LANG_LABELS[lang]}
                </Text>
                {language === lang && <Ionicons name="checkmark" size={18} color="#1A3C6E" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { paddingBottom: 32 },
  profileHeader: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 20, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#1A3C6E', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 20 },
  fullName: { fontSize: 16, fontWeight: '700', color: '#111827' },
  refCodeSmall: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  tierBadge: { backgroundColor: '#EFF6FF', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  tierBadgeText: { color: '#1A3C6E', fontWeight: '700', fontSize: 12 },
  sectionHeader: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', marginTop: 20, marginBottom: 8, paddingHorizontal: 20, textTransform: 'uppercase', letterSpacing: 0.5 },
  section: { backgroundColor: '#fff', borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#E5E7EB' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  rowLabel: { fontSize: 12, color: '#9CA3AF', marginBottom: 2 },
  rowValue: { fontSize: 15, color: '#111827' },
  actionText: { flex: 1, fontSize: 15, color: '#111827' },
  unconfirmedBadge: { backgroundColor: '#FEF3C7', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  unconfirmedText: { fontSize: 11, color: '#92400E', fontWeight: '600' },
  refRow: { padding: 16, gap: 10 },
  refCode: { fontSize: 22, fontWeight: '800', color: '#1A3C6E', letterSpacing: 1 },
  changeRefBtn: { alignSelf: 'flex-start', backgroundColor: '#EFF6FF', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  changeRefText: { color: '#1A3C6E', fontWeight: '600', fontSize: 13 },
  refChangedNote: { fontSize: 13, color: '#9CA3AF' },
  ipRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  ipNull: { fontSize: 14, color: '#6B7280' },
  bindBtn: { backgroundColor: '#1A3C6E', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8 },
  bindBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  ipCard: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  ipBin: { fontSize: 15, fontWeight: '600', color: '#111827' },
  ipName: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  ipBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  ipBadgeText: { fontSize: 12, fontWeight: '600' },
  rejectReason: { fontSize: 13, color: '#EF4444', paddingHorizontal: 16, paddingBottom: 8 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36 },
  modalTitle: { fontSize: 14, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 16 },
  modalOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  modalOptionActive: {},
  modalOptionText: { fontSize: 16, color: '#111827' },
  modalOptionTextActive: { fontWeight: '700', color: '#1A3C6E' },
})
