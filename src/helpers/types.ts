export type Language = 'ru' | 'kz'

export type UserRole = 'partner' | 'admin'

export interface UserProfile {
  id: number
  phone: string
  first_name: string
  last_name: string | null
  patronymic: string | null
  dob: string
  email: string | null
  email_confirmed: boolean
  city: string
  avatar_url: string | null
  ref_code: string
  ref_code_changed: boolean
  status_tier: string
  is_frozen: boolean
  team_volume: number
  created_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface Product {
  id: number
  sku: string
  name_ru: string
  name_kz: string | null
  size: 'NB' | 'S' | 'M' | 'L' | 'XL' | 'XXL'
  image_url: string | null
  available_qty: number
  price: number
}

export interface CartItem {
  product_id: number
  blocks_count: number
  unit_price: number
  product: Product
  expires_at: string
}

export interface Order {
  id: number
  status: string
  total_blocks: number
  total_amount: number
  payment_method: string
  delivery_method: string
  created_at: string
  items: OrderItem[]
}

export interface OrderItem {
  product_id: number
  product_name: string
  size: string
  blocks_count: number
  unit_price: number
}

export interface FaqItem {
  id: number
  question_ru: string
  question_kz: string | null
  answer_ru: string
  answer_kz: string | null
  sort_order: number
}

export interface IpToo {
  id: number
  type: 'ip' | 'too'
  iin_bin: string
  name: string | null
  status: 'pending' | 'verified' | 'rejected'
  rejection_reason: string | null
  created_at: string
}

export interface Session {
  id: number
  device_info: Record<string, string> | null
  ip: string | null
  created_at: string
  last_used_at: string
  is_current: boolean
}
