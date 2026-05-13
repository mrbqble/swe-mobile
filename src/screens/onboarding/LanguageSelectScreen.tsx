import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useLanguage } from '../../context/LanguageContext'

/**
 * Shown ONCE on first launch before any auth screens.
 * Saving the language causes LanguageContext.isSet → true,
 * which makes RootNavigator switch to the normal AuthNavigator.
 * No back navigation — this navigator is replaced entirely.
 */
export default function LanguageSelectScreen() {
  const { setLanguage } = useLanguage()

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.inner}>
        <Text style={styles.logo}>iCare</Text>
        <Text style={styles.title}>Выберите язык{'\n'}Тілді таңдаңыз</Text>
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.btn} onPress={() => setLanguage('ru')}>
            <Text style={styles.btnText}>Русский</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btn} onPress={() => setLanguage('kz')}>
            <Text style={styles.btnText}>Қазақша</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  inner: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  logo: { fontSize: 48, fontWeight: '800', color: '#1A3C6E', letterSpacing: 2, marginBottom: 32 },
  title: { fontSize: 20, fontWeight: '600', color: '#374151', textAlign: 'center', lineHeight: 30, marginBottom: 48 },
  btnRow: { flexDirection: 'row', gap: 16, width: '100%' },
  btn: {
    flex: 1,
    backgroundColor: '#1A3C6E',
    borderRadius: 14,
    paddingVertical: 18,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 17 },
})
