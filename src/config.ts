export const config = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1',
  supportPhone: process.env.EXPO_PUBLIC_SUPPORT_PHONE ?? '77001234567',
  appStoreUrl: process.env.EXPO_PUBLIC_APP_STORE_URL ?? 'https://apps.apple.com/app/id0000000000',
  playStoreUrl: process.env.EXPO_PUBLIC_PLAY_STORE_URL ?? 'market://details?id=kz.icare.partner',
  minSupportedVersion: process.env.EXPO_PUBLIC_MIN_VERSION ?? '1.0.0',
}
