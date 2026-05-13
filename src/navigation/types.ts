import { AuthTokens, UserProfile } from '../helpers/types'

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
  EmailConfirm: { tokens: AuthTokens; user: UserProfile }
  Login: { phone?: string }
}

export type AppTabParamList = {
  Home: undefined
  Catalog: undefined
  Profile: undefined
  Help: undefined
}
