import { get, post, patch, del } from './httpClient'

export interface RegisterData {
  phone: string
  country_code: string
  full_name: string
  date_of_birth: string
  email: string
  password: string
  confirm_password: string
  city: string
  ref_code: string
  consent_version: string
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
    sendOtp: (phone: string, country_code: string, purpose: string) =>
      post('/auth/otp/send', { phone, country_code, purpose }),
    verifyOtp: (phone: string, code: string, purpose: string) =>
      post('/auth/otp/verify', { phone, code, purpose }),
    register: (data: RegisterData) =>
      post('/auth/register', data),
    login: (phone: string, password: string) =>
      post('/auth/login', { phone, password }),
    refresh: (refreshToken: string) =>
      post('/auth/token/refresh', { refresh_token: refreshToken }),
    logout: () =>
      post('/auth/logout'),
    checkPhone: (phone: string) =>
      get('/auth/check-phone', { params: { phone } }),
    checkRefcode: (code: string) =>
      get('/auth/check-refcode', { params: { code } }),
    forgotPassword: (phone: string) =>
      post('/auth/password/forgot', { phone }),
    resetPassword: (phone: string, otp_code: string, new_password: string) =>
      post('/auth/password/reset', { phone, otp_code, new_password }),
  },
  user: {
    me: () =>
      get('/users/me'),
    update: (data: Partial<UpdateProfileData>) =>
      patch('/users/me', data),
    registerPushToken: (token: string) =>
      post('/users/push-token', { token }),
    confirmEmail: (code: string) =>
      post('/auth/email/confirm', { code }),
    resendEmailConfirm: () =>
      post('/auth/email/resend'),
    changeEmail: (new_email: string) =>
      post('/auth/email/change', { new_email }),
  },
  products: {
    list: (params?: { page?: number; limit?: number; search?: string }) =>
      get('/products', { params: params as Record<string, string> | undefined }),
    get: (id: number) =>
      get(`/products/${id}`),
  },
  cart: {
    get: () => get('/cart'),
    add: (productId: number, blocksCount: number) =>
      post('/cart', { product_id: productId, blocks_count: blocksCount }),
    update: (productId: number, blocksCount: number) =>
      patch(`/cart/${productId}`, { blocks_count: blocksCount }),
    remove: (productId: number) =>
      del(`/cart/${productId}`),
    clear: () => del('/cart'),
  },
  orders: {
    create: (idempotencyKey: string, payload?: { delivery_method?: string; total_blocks?: number }) =>
      post('/orders', { idempotency_key: idempotencyKey, ...payload }),
    list: (params?: { page?: number; limit?: number }) =>
      get('/orders', { params: params as Record<string, string> | undefined }),
    get: (id: number) =>
      get(`/orders/${id}`),
  },
  payment: {
    initiate: (orderId: number, method: 'kaspi' | 'cash' | 'invoice') =>
      post('/payments/initiate', { order_id: orderId, method }),
  },
  profile: {
    changePassword: (currentPassword: string, newPassword: string) =>
      post('/users/me/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
      }),
    sessions: () => get('/auth/sessions'),
    deleteSession: (sessionId: number) =>
      del(`/auth/sessions/${sessionId}`),
    changeRefCode: (newCode: string) =>
      post('/auth/ref-code/change', { new_ref_code: newCode }),
    confirmEmail: (code: string) =>
      post('/auth/email/confirm', { code }),
    requestDelete: (phone: string, country_code: string) =>
      post('/auth/otp/send', { phone, country_code, purpose: 'deletion' }),
    confirmDelete: (code: string) =>
      del('/auth/account', { otp_code: code }),
  },
  ipToo: {
    get: () => get('/users/me/ip-too'),
    bind: (iinBin: string) =>
      post('/users/me/ip-too', { iin_bin: iinBin }),
    remove: () => del('/users/me/ip-too'),
  },
  faq: {
    list: () => get('/faq'),
  },
  support: {
    suggest: (text: string) =>
      post('/support/suggestions', { text }),
  },
}
