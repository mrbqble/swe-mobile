import React, { useEffect } from 'react'
import { View, ActivityIndicator } from 'react-native'
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { Ionicons } from '@expo/vector-icons'

import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { t } from '../utils/t'
import { setNavigationRef } from '../utils/handleNotificationTap'
import {
  AuthStackParamList,
  AppTabParamList,
  HomeStackParamList,
  CatalogStackParamList,
  ProfileStackParamList,
  HelpStackParamList,
  OnboardingStackParamList,
} from './types'

// Onboarding screen
import LanguageSelectScreen from '../screens/onboarding/LanguageSelectScreen'

// Auth screens
import WelcomeScreen from '../screens/auth/WelcomeScreen'
import PhoneScreen from '../screens/auth/PhoneScreen'
import OtpScreen from '../screens/auth/OtpScreen'
import LoginScreen from '../screens/auth/LoginScreen'
import RegisterStep1Screen from '../screens/auth/RegisterStep1Screen'
import RegisterStep2Screen from '../screens/auth/RegisterStep2Screen'
import RegisterStep3Screen from '../screens/auth/RegisterStep3Screen'
import EmailConfirmScreen from '../screens/auth/EmailConfirmScreen'

// Home tab screens
import HomeScreen from '../screens/home/HomeScreen'
import OrderDetailScreen from '../screens/home/OrderDetailScreen'

// Catalog tab screens
import CatalogScreen from '../screens/catalog/CatalogScreen'
import ProductDetailScreen from '../screens/catalog/ProductDetailScreen'
import CartScreen from '../screens/catalog/CartScreen'
import OrderConfirmScreen from '../screens/catalog/OrderConfirmScreen'
import OrderSuccessScreen from '../screens/catalog/OrderSuccessScreen'

// Profile tab screens
import ProfileScreen from '../screens/profile/ProfileScreen'
import EditFieldScreen from '../screens/profile/EditFieldScreen'
import ChangeRefCodeScreen from '../screens/profile/ChangeRefCodeScreen'
import IpTooScreen from '../screens/profile/IpTooScreen'
import ChangePasswordScreen from '../screens/profile/ChangePasswordScreen'
import SessionsScreen from '../screens/profile/SessionsScreen'
import DeleteAccountScreen from '../screens/profile/DeleteAccountScreen'

// Help tab screens
import HelpScreen from '../screens/help/HelpScreen'

// Components
import OfflineBanner from '../components/OfflineBanner'
import ErrorBoundary from '../components/ErrorBoundary'

const OnboardingStack = createNativeStackNavigator<OnboardingStackParamList>()
const AuthStack = createNativeStackNavigator<AuthStackParamList>()
const AppTab = createBottomTabNavigator<AppTabParamList>()
const HomeStack = createNativeStackNavigator<HomeStackParamList>()
const CatalogStack = createNativeStackNavigator<CatalogStackParamList>()
const ProfileStack = createNativeStackNavigator<ProfileStackParamList>()
const HelpStack = createNativeStackNavigator<HelpStackParamList>()

export const navigationRef = createNavigationContainerRef<AppTabParamList>()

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

function HomeNavigator() {
  return (
    <ErrorBoundary>
      <HomeStack.Navigator>
        <HomeStack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
        <HomeStack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Заказ', headerBackTitle: 'Назад' }} />
      </HomeStack.Navigator>
    </ErrorBoundary>
  )
}

function CatalogNavigator() {
  return (
    <ErrorBoundary>
      <CatalogStack.Navigator>
        <CatalogStack.Screen name="Catalog" component={CatalogScreen} options={{ headerShown: false }} />
        <CatalogStack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Товар', headerBackTitle: 'Назад' }} />
        <CatalogStack.Screen name="Cart" component={CartScreen} options={{ title: 'Корзина', headerBackTitle: 'Назад' }} />
        <CatalogStack.Screen name="OrderConfirm" component={OrderConfirmScreen} options={{ title: 'Оформление заказа', headerBackTitle: 'Назад' }} />
        <CatalogStack.Screen name="OrderSuccess" component={OrderSuccessScreen} options={{ headerShown: false }} />
      </CatalogStack.Navigator>
    </ErrorBoundary>
  )
}

function ProfileNavigator() {
  return (
    <ErrorBoundary>
      <ProfileStack.Navigator>
        <ProfileStack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
        <ProfileStack.Screen name="EditField" component={EditFieldScreen} options={({ route }: { route: { params: { label: string } } }) => ({ title: route.params.label, headerBackTitle: 'Назад' })} />
        <ProfileStack.Screen name="ChangeRefCode" component={ChangeRefCodeScreen} options={{ title: 'Изменить код', headerBackTitle: 'Назад' }} />
        <ProfileStack.Screen name="IpToo" component={IpTooScreen} options={{ title: 'ИП / ТОО', headerBackTitle: 'Назад' }} />
        <ProfileStack.Screen name="ChangePassword" component={ChangePasswordScreen} options={{ title: 'Сменить пароль', headerBackTitle: 'Назад' }} />
        <ProfileStack.Screen name="Sessions" component={SessionsScreen} options={{ title: 'Активные сессии', headerBackTitle: 'Назад' }} />
        <ProfileStack.Screen name="DeleteAccount" component={DeleteAccountScreen} options={{ title: 'Удаление аккаунта', headerBackTitle: 'Назад' }} />
      </ProfileStack.Navigator>
    </ErrorBoundary>
  )
}

function HelpNavigator() {
  return (
    <ErrorBoundary>
      <HelpStack.Navigator>
        <HelpStack.Screen name="Help" component={HelpScreen} options={{ headerShown: false }} />
      </HelpStack.Navigator>
    </ErrorBoundary>
  )
}

function AppTabs() {
  const { language } = useLanguage()

  return (
    <AppTab.Navigator
      screenOptions={({ route }: { route: { name: string } }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#1A3C6E',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: { backgroundColor: '#fff' },
        tabBarIcon: ({ color, size }: { color: string; size: number }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            HomeTab: 'home-outline',
            CatalogTab: 'cube-outline',
            ProfileTab: 'person-outline',
            HelpTab: 'help-circle-outline',
          }
          return <Ionicons name={icons[route.name] ?? 'ellipse-outline'} size={size} color={color} />
        },
      })}
    >
      <AppTab.Screen name="HomeTab" component={HomeNavigator} options={{ tabBarLabel: t('home', language) }} />
      <AppTab.Screen name="CatalogTab" component={CatalogNavigator} options={{ tabBarLabel: t('catalog', language) }} />
      <AppTab.Screen name="ProfileTab" component={ProfileNavigator} options={{ tabBarLabel: t('profile', language) }} />
      <AppTab.Screen name="HelpTab" component={HelpNavigator} options={{ tabBarLabel: t('help', language) }} />
    </AppTab.Navigator>
  )
}

export default function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth()
  const { isLoaded: langLoaded, isSet: langSet } = useLanguage()

  useEffect(() => {
    setNavigationRef(navigationRef)
  }, [])

  // Wait for BOTH auth session restore and AsyncStorage language check
  if (isLoading || !langLoaded) {
    return (
      <>
        <OfflineBanner />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
          <ActivityIndicator size="large" color="#1A3C6E" />
        </View>
      </>
    )
  }

  // First launch — no language stored yet
  if (!langSet) {
    return (
      <>
        <OfflineBanner />
        <NavigationContainer>
          <OnboardingStack.Navigator screenOptions={{ headerShown: false }}>
            <OnboardingStack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
          </OnboardingStack.Navigator>
        </NavigationContainer>
      </>
    )
  }

  return (
    <>
      <OfflineBanner />
      <NavigationContainer ref={navigationRef}>
        {isAuthenticated ? <AppTabs /> : <AuthNavigator />}
      </NavigationContainer>
    </>
  )
}
