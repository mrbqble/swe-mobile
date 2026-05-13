import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Linking,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import Constants from 'expo-constants'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { HelpStackParamList } from '../../navigation/types'
import { api } from '../../api'
import { FaqItem } from '../../helpers/types'
import { useAuth } from '../../context/AuthContext'
import { toastShow } from '../../helpers/toast'
import { config } from '../../config'
import { useLanguage } from '../../context/LanguageContext'
import { t } from '../../utils/t'
import EmptyState from '../../components/EmptyState'

type Props = NativeStackScreenProps<HelpStackParamList, 'Help'>

export default function HelpScreen({ navigation }: Props) {
  const { user } = useAuth()
  const { language } = useLanguage()
  const [faqItems, setFaqItems] = useState<FaqItem[]>([])
  const [faqLoading, setFaqLoading] = useState(true)
  const [openIds, setOpenIds] = useState<Set<number>>(new Set())
  const [suggestion, setSuggestion] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    api.faq.list()
      .then((res) => setFaqItems(res.items ?? res ?? []))
      .catch(() => {})
      .finally(() => setFaqLoading(false))
  }, [])

  function toggleFaq(id: number) {
    setOpenIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function sendSuggestion() {
    if (suggestion.trim().length < 10 || sending) return
    setSending(true)
    try {
      await api.support.suggest(suggestion.trim())
      setSuggestion('')
      toastShow('Спасибо!', 'Ваше предложение принято.')
    } catch (e: any) {
      toastShow(t('error', language), e?.message)
    } finally {
      setSending(false)
    }
  }

  function openWhatsApp() {
    const greeting = user
      ? `Здравствуйте! Я партнёр iCare, мой ID: ${user.id}`
      : 'Здравствуйте! Я партнёр iCare.'
    const url = `https://wa.me/${config.supportPhone}?text=${encodeURIComponent(greeting)}`
    Linking.openURL(url)
  }

  const appVersion = Constants.expoConfig?.version ?? '1.0.0'

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>{t('help', language)}</Text>

        {/* FAQ */}
        <Text style={styles.sectionTitle}>FAQ</Text>
        {faqLoading ? (
          <ActivityIndicator color="#1A3C6E" style={{ marginVertical: 16 }} />
        ) : faqItems.length === 0 ? (
          <EmptyState icon="help-circle-outline" title="FAQ появится в ближайшее время." />
        ) : (
          faqItems.map((item) => {
            const isOpen = openIds.has(item.id)
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                onPress={() => toggleFaq(item.id)}
                activeOpacity={0.8}
              >
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQuestion}>{item.question_ru}</Text>
                  <Ionicons
                    name={isOpen ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color="#6B7280"
                  />
                </View>
                {isOpen && (
                  <Text style={styles.faqAnswer}>{item.answer_ru}</Text>
                )}
              </TouchableOpacity>
            )
          })
        )}

        {/* WhatsApp support */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Поддержка</Text>
        <TouchableOpacity style={styles.whatsAppBtn} onPress={openWhatsApp}>
          <Ionicons name="logo-whatsapp" size={22} color="#fff" />
          <Text style={styles.whatsAppText}>{t('contactSupport', language)}</Text>
        </TouchableOpacity>

        {/* Suggestions */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Книга предложений</Text>
        <TextInput
          style={styles.suggestionInput}
          value={suggestion}
          onChangeText={setSuggestion}
          placeholder="Поделитесь идеей или предложением..."
          placeholderTextColor="#9CA3AF"
          multiline
          numberOfLines={4}
          maxLength={2000}
          textAlignVertical="top"
        />
        <View style={styles.suggestionFooter}>
          <Text style={styles.charCount}>{suggestion.length}/2000</Text>
          <TouchableOpacity
            style={[styles.sendBtn, (suggestion.trim().length < 10 || sending) && styles.sendBtnDisabled]}
            onPress={sendSuggestion}
            disabled={suggestion.trim().length < 10 || sending}
          >
            {sending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.sendBtnText}>Отправить</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerVersion}>iCare v{appVersion}</Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={() => toastShow('Скоро')}>
              <Text style={styles.footerLink}>Условия использования</Text>
            </TouchableOpacity>
            <Text style={styles.footerSep}> | </Text>
            <TouchableOpacity onPress={() => toastShow('Скоро')}>
              <Text style={styles.footerLink}>Политика конфиденциальности</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 20, paddingBottom: 32 },
  pageTitle: { fontSize: 24, fontWeight: '800', color: '#1A3C6E', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 12 },
  faqItem: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', padding: 16, marginBottom: 8 },
  faqItemOpen: { borderColor: '#1A3C6E' },
  faqHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  faqQuestion: { flex: 1, fontSize: 14, fontWeight: '600', color: '#111827', lineHeight: 20 },
  faqAnswer: { fontSize: 14, color: '#374151', lineHeight: 22, marginTop: 12 },
  whatsAppBtn: { backgroundColor: '#25D366', borderRadius: 12, paddingVertical: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  whatsAppText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  suggestionInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, padding: 14, fontSize: 14, color: '#111827', minHeight: 100, marginBottom: 8 },
  suggestionFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  charCount: { fontSize: 12, color: '#9CA3AF' },
  sendBtn: { backgroundColor: '#1A3C6E', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 20 },
  sendBtnDisabled: { backgroundColor: '#D1D5DB' },
  sendBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  footer: { marginTop: 32, alignItems: 'center', gap: 6 },
  footerVersion: { fontSize: 12, color: '#9CA3AF' },
  footerLinks: { flexDirection: 'row', alignItems: 'center' },
  footerLink: { fontSize: 12, color: '#1A3C6E' },
  footerSep: { fontSize: 12, color: '#9CA3AF' },
})
