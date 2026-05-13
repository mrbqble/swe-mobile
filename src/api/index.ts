import { get, post, patch, del } from './httpClient'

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
    sessions: () => get('/users/me/sessions'),
    deleteSession: (sessionId: number) =>
      del(`/users/me/sessions/${sessionId}`),
    changeRefCode: (newCode: string) =>
      post('/users/me/ref-code', { new_code: newCode }),
    confirmEmail: (code: string) =>
      post('/users/me/email-confirm', { code }),
    requestDelete: () => post('/users/me/delete-request'),
    confirmDelete: (code: string) =>
      post('/users/me/delete-confirm', { code }),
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
