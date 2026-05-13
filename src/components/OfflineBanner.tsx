import React, { useEffect, useRef, useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import NetInfo from '@react-native-community/netinfo'

type BannerStatus = 'hidden' | 'offline' | 'restored'

export default function OfflineBanner() {
  const [status, setStatus] = useState<BannerStatus>('hidden')
  const wasOffline = useRef(false)
  const restoredTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? true
      if (!connected) {
        wasOffline.current = true
        if (restoredTimer.current) {
          clearTimeout(restoredTimer.current)
          restoredTimer.current = null
        }
        setStatus('offline')
      } else if (wasOffline.current) {
        setStatus('restored')
        restoredTimer.current = setTimeout(() => setStatus('hidden'), 2000)
      }
    })
    return () => {
      unsub()
      if (restoredTimer.current) clearTimeout(restoredTimer.current)
    }
  }, [])

  if (status === 'hidden') return null

  return (
    <View style={[styles.banner, status === 'restored' ? styles.restored : styles.offline]}>
      <Text style={styles.text}>
        {status === 'restored' ? 'Соединение восстановлено' : 'Нет подключения к интернету'}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: { height: 32, justifyContent: 'center', alignItems: 'center', zIndex: 999 },
  offline: { backgroundColor: '#DC2626' },
  restored: { backgroundColor: '#16A34A' },
  text: { color: '#fff', fontSize: 13, fontWeight: '600' },
})
