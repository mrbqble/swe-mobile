import React from 'react'
import { Modal, View, Text, TouchableOpacity, StyleSheet, Platform, Linking } from 'react-native'
import { config } from '../config'

type Props = { visible: boolean }

export default function ForceUpdateModal({ visible }: Props) {
  async function openStore() {
    const url = Platform.OS === 'ios' ? config.appStoreUrl : config.playStoreUrl
    const canOpen = await Linking.canOpenURL(url).catch(() => false)
    if (canOpen) {
      await Linking.openURL(url).catch(() => {})
    }
  }

  return (
    <Modal visible={visible} transparent={false} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.title}>Доступна новая версия iCare</Text>
        <Text style={styles.body}>Обновите приложение, чтобы продолжить.</Text>
        <TouchableOpacity style={styles.btn} onPress={openStore}>
          <Text style={styles.btnText}>Обновить</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: 16 },
  body: { fontSize: 16, color: '#6B7280', textAlign: 'center', lineHeight: 24, marginBottom: 32 },
  btn: { backgroundColor: '#1A3C6E', borderRadius: 12, paddingVertical: 16, paddingHorizontal: 48 },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
})
