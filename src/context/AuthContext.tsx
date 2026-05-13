import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { UserProfile, AuthTokens } from '../helpers/types'
import { saveTokens, clearTokens, getAccessToken } from '../api/token'
import { api } from '../api/index'
import emitter from '../helpers/events'
import { registerPushToken } from '../utils/registerPushToken'

interface AuthState {
  user: UserProfile | null
  isLoading: boolean
  isAuthenticated: boolean
}

type AuthAction =
  | { type: 'SET_USER'; user: UserProfile }
  | { type: 'CLEAR_USER' }
  | { type: 'SET_LOADING'; loading: boolean }

function reducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.user, isAuthenticated: true, isLoading: false }
    case 'CLEAR_USER':
      return { user: null, isAuthenticated: false, isLoading: false }
    case 'SET_LOADING':
      return { ...state, isLoading: action.loading }
    default:
      return state
  }
}

const initialState: AuthState = { user: null, isLoading: true, isAuthenticated: false }

interface AuthContextValue extends AuthState {
  login: (tokens: AuthTokens, user: UserProfile) => Promise<void>
  logout: () => Promise<void>
  updateUser: (user: UserProfile) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    async function restoreSession() {
      try {
        const token = await getAccessToken()
        if (token) {
          const user = await api.user.me()
          dispatch({ type: 'SET_USER', user })
          registerPushToken()
        } else {
          dispatch({ type: 'SET_LOADING', loading: false })
        }
      } catch {
        await clearTokens()
        dispatch({ type: 'SET_LOADING', loading: false })
      }
    }

    restoreSession()

    const unsub = emitter.on('auth:logout', () => {
      dispatch({ type: 'CLEAR_USER' })
    })
    return unsub
  }, [])

  async function login(tokens: AuthTokens, user: UserProfile) {
    await saveTokens(tokens.access_token, tokens.refresh_token)
    dispatch({ type: 'SET_USER', user })
    registerPushToken()
  }

  async function logout() {
    try {
      await api.auth.logout()
    } catch {}
    await clearTokens()
    dispatch({ type: 'CLEAR_USER' })
  }

  function updateUser(user: UserProfile) {
    dispatch({ type: 'SET_USER', user })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
