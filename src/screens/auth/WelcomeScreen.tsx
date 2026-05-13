import React, { useState, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthStackParamList } from '../../navigation/types'
import { Language } from '../../helpers/types'

type Props = NativeStackScreenProps<AuthStackParamList, 'Welcome'>

const LANG_KEY = 'icare_language'

export default function WelcomeScreen({ navigation }: Props) {
  const [lang, setLang] = useState<Language>('ru')

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY).then((v) => {
      if (v === 'ru' || v === 'kz') setLang(v)
    })
  }, [])

  function toggleLang() {
    const next: Language = lang === 'ru' ? 'kz' : 'ru'
    setLang(next)
    AsyncStorage.setItem(LANG_KEY, next)
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.center}>
        <Text style={styles.logo}>iCare</Text>
        <Text style={styles.tagline}>Ваш партнёрский кабинет</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate('Phone', { mode: 'login' })}
        >
          <Text style={styles.primaryBtnText}>Войти</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.outlineBtn}
          onPress={() => navigation.navigate('Phone', { mode: 'register' })}
        >
          <Text style={styles.outlineBtnText}>Зарегистрироваться</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.langToggle} onPress={toggleLang}>
        <Text style={[styles.langOption, lang === 'ru' && styles.langActive]}>RU</Text>
        <Text style={styles.langSep}> | </Text>
        <Text style={[styles.langOption, lang === 'kz' && styles.langActive]}>KZ</Text>
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', justifyContent: 'space-between', paddingHorizontal: 24, paddingBottom: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: { fontSize: 48, fontWeight: '800', color: '#1A3C6E', letterSpacing: 2 },
  tagline: { fontSize: 16, color: '#6B7280', marginTop: 12 },
  buttons: { gap: 12, marginBottom: 24 },
  primaryBtn: {
    backgroundColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: '#1A3C6E',
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  outlineBtnText: { color: '#1A3C6E', fontWeight: '700', fontSize: 16 },
  langToggle: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 8 },
  langOption: { fontSize: 14, color: '#9CA3AF', fontWeight: '600' },
  langActive: { color: '#1A3C6E' },
  langSep: { fontSize: 14, color: '#9CA3AF' },
})
