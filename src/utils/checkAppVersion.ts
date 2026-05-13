import AsyncStorage from '@react-native-async-storage/async-storage'
import Constants from 'expo-constants'
import { config } from '../config'

const VERSION_KEY = 'icare_last_version'

function versionToInt(v: string): number {
  const parts = v.split('.').map((p) => parseInt(p, 10))
  return (parts[0] ?? 0) * 1_000_000 + (parts[1] ?? 0) * 1_000 + (parts[2] ?? 0)
}

export async function checkAppVersion(): Promise<{ forceUpdate: boolean }> {
  const current = Constants.expoConfig?.version ?? '1.0.0'
  const stored = await AsyncStorage.getItem(VERSION_KEY)
  if (stored !== current) {
    await AsyncStorage.setItem(VERSION_KEY, current)
  }
  const forceUpdate = versionToInt(current) < versionToInt(config.minSupportedVersion)
  return { forceUpdate }
}
