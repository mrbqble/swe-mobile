import { AuthTokens, UserProfile, CartItem } from '../helpers/types'

export type OnboardingStackParamList = {
  LanguageSelect: undefined
}

export interface Step1Data {
  first_name: string
  last_name?: string
  dob: string
  email: string
}

export type AuthStackParamList = {
  Welcome: undefined
  Phone: { mode: 'login' | 'register' }
  Otp: { phone: string; mode: 'login' | 'register' }
  RegisterStep1: { phone: string }
  RegisterStep2: { phone: string; step1Data: Step1Data }
  RegisterStep3: { phone: string; step1Data: Step1Data; password: string }
  EmailConfirm: { tokens: AuthTokens; user: UserProfile; fromProfile?: boolean }
  Login: { phone?: string }
}

export type HomeStackParamList = {
  Home: undefined
  OrderDetail: { orderId: number }
}

export type CatalogStackParamList = {
  Catalog: undefined
  ProductDetail: { productId: number }
  Cart: undefined
  OrderConfirm: { cartItems: CartItem[]; totalAmount: number; totalBlocks: number }
  OrderSuccess: { orderId: number; totalAmount: number }
}

export type ProfileStackParamList = {
  Profile: undefined
  EditField: { field: string; label: string; currentValue: string; type: 'text' | 'email' | 'date' | 'city' }
  ChangeRefCode: undefined
  IpToo: undefined
  ChangePassword: undefined
  Sessions: undefined
  DeleteAccount: undefined
}

export type HelpStackParamList = {
  Help: undefined
}

export type AppTabParamList = {
  HomeTab: undefined
  CatalogTab: undefined
  ProfileTab: undefined
  HelpTab: undefined
}
