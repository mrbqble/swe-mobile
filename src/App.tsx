import React, { useEffect, useState } from 'react'
import { Keyboard, TouchableWithoutFeedback, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import * as Notifications from 'expo-notifications'
import { AuthProvider } from './context/AuthContext'
import { LanguageProvider } from './context/LanguageContext'
import RootNavigator from './navigation/RootNavigator'
import ToastHost from './modules/shared/ToastHost'
import ForceUpdateModal from './components/ForceUpdateModal'
import { checkAppVersion } from './utils/checkAppVersion'
import { handleNotificationTap } from './utils/handleNotificationTap'

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
})

export default function App() {
  const [forceUpdate, setForceUpdate] = useState(false)

  useEffect(() => {
    checkAppVersion().then(({ forceUpdate: fu }) => {
      if (fu) setForceUpdate(true)
    })
  }, [])

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(handleNotificationTap)
    return () => sub.remove()
  }, [])

  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <AuthProvider>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={{ flex: 1 }}>
              <RootNavigator />
              <ToastHost />
              <ForceUpdateModal visible={forceUpdate} />
            </View>
          </TouchableWithoutFeedback>
        </AuthProvider>
      </LanguageProvider>
    </SafeAreaProvider>
  )
}
