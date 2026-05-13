import * as Notifications from 'expo-notifications'
import { api } from '../api'

export async function registerPushToken(): Promise<void> {
  try {
    const { status } = await Notifications.requestPermissionsAsync()
    if (status !== 'granted') return
    const token = (await Notifications.getExpoPushTokenAsync()).data
    await api.user.registerPushToken(token)
  } catch {
    // non-fatal — push is best-effort
  }
}
