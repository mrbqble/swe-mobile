import React from 'react'
import { View, ActivityIndicator } from 'react-native'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'

import { useAuth } from '../context/AuthContext'
import { AuthStackParamList, AppTabParamList } from './types'

import WelcomeScreen from '../screens/auth/WelcomeScreen'
import PhoneScreen from '../screens/auth/PhoneScreen'
import OtpScreen from '../screens/auth/OtpScreen'
import LoginScreen from '../screens/auth/LoginScreen'
import RegisterStep1Screen from '../screens/auth/RegisterStep1Screen'
import RegisterStep2Screen from '../screens/auth/RegisterStep2Screen'
import RegisterStep3Screen from '../screens/auth/RegisterStep3Screen'
import EmailConfirmScreen from '../screens/auth/EmailConfirmScreen'

import HomeScreen from '../screens/home/HomeScreen'
import CatalogScreen from '../screens/catalog/CatalogScreen'
import ProfileScreen from '../screens/profile/ProfileScreen'
import HelpScreen from '../screens/help/HelpScreen'

const AuthStack = createNativeStackNavigator<AuthStackParamList>()
const AppTab = createBottomTabNavigator<AppTabParamList>()

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Welcome" component={WelcomeScreen} />
      <AuthStack.Screen name="Phone" component={PhoneScreen} />
      <AuthStack.Screen name="Otp" component={OtpScreen} />
      <AuthStack.Screen name="RegisterStep1" component={RegisterStep1Screen} />
      <AuthStack.Screen name="RegisterStep2" component={RegisterStep2Screen} />
      <AuthStack.Screen name="RegisterStep3" component={RegisterStep3Screen} />
      <AuthStack.Screen name="EmailConfirm" component={EmailConfirmScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  )
}

function AppTabs() {
  return (
    <AppTab.Navigator
      screenOptions={({ route }: { route: { name: string } }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1A3C6E',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: { backgroundColor: '#fff' },
        tabBarIcon: ({ color, size }: { color: string; size: number }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home-outline',
            Catalog: 'cube-outline',
            Profile: 'person-outline',
            Help: 'help-circle-outline',
          }
          return <Ionicons name={icons[route.name] ?? 'ellipse-outline'} size={size} color={color} />
        },
      })}
    >
      <AppTab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Главная' }} />
      <AppTab.Screen name="Catalog" component={CatalogScreen} options={{ tabBarLabel: 'Каталог' }} />
      <AppTab.Screen name="Profile" component={ProfileScreen} options={{ tabBarLabel: 'Профиль' }} />
      <AppTab.Screen name="Help" component={HelpScreen} options={{ tabBarLabel: 'Помощь' }} />
    </AppTab.Navigator>
  )
}

export default function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#1A3C6E" />
      </View>
    )
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppTabs /> : <AuthNavigator />}
    </NavigationContainer>
  )
}
