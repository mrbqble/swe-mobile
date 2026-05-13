import { get, post, patch } from './httpClient'

export interface RegisterData {
  phone: string
  first_name: string
  last_name?: string
  patronymic?: string
  dob: string
  email: string
  password: string
  city: string
  ref_code: string
  consent: boolean
}

export interface UpdateProfileData {
  first_name?: string
  last_name?: string
  patronymic?: string
  dob?: string
  email?: string
  city?: string
  avatar_url?: string
}

export const api = {
  auth: {
    sendOtp: (phone: string) =>
      post('/auth/send-otp', { phone }),
    verifyOtp: (phone: string, code: string) =>
      post('/auth/verify-otp', { phone, code }),
    register: (data: RegisterData) =>
      post('/auth/register', data),
    login: (phone: string, password: string) =>
      post('/auth/login', { phone, password }),
    refresh: (refreshToken: string) =>
      post('/auth/refresh', { refresh_token: refreshToken }),
    logout: () =>
      post('/auth/logout'),
  },
  user: {
    me: () =>
      get('/users/me'),
    update: (data: Partial<UpdateProfileData>) =>
      patch('/users/me', data),
    registerPushToken: (token: string) =>
      post('/users/me/push-token', { token }),
    confirmEmail: (code: string) =>
      post('/users/me/email-confirm', { code }),
  },
}
