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
