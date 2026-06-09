import { getAccessToken, getRefreshToken, saveTokens, clearTokens } from './token'
import emitter from '../helpers/events'

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api/v1'

type RequestConfig = {
  headers?: Record<string, string>
  params?: Record<string, string>
}

async function buildHeaders(extra?: Record<string, string>): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(extra ?? {}),
  }
  const token = await getAccessToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}

function buildUrl(path: string, params?: Record<string, string>): string {
  const url = `${BASE_URL}${path}`
  if (!params || Object.keys(params).length === 0) return url
  const qs = new URLSearchParams(params).toString()
  return `${url}?${qs}`
}

async function request(
  method: string,
  path: string,
  body?: unknown,
  config?: RequestConfig,
): Promise<any> {
  const url = buildUrl(path, config?.params)
  const headers = await buildHeaders(config?.headers)
  const init: RequestInit = { method, headers }
  if (body !== undefined) init.body = JSON.stringify(body)

  let res = await fetch(url, init)

  if (res.status === 401) {
    const refreshToken = await getRefreshToken()
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${BASE_URL}/auth/token/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })
        if (refreshRes.ok) {
          const data = await refreshRes.json()
          if (data?.access_token) {
            await saveTokens(data.access_token, data.refresh_token ?? refreshToken)
            const retryHeaders = await buildHeaders(config?.headers)
            res = await fetch(url, { ...init, headers: retryHeaders })
          } else {
            await clearTokens()
            emitter.emit('auth:logout')
            const err: any = new Error('Session expired')
            err.status = 401
            throw err
          }
        } else {
          await clearTokens()
          emitter.emit('auth:logout')
          const err: any = new Error('Session expired')
          err.status = 401
          throw err
        }
      } catch (e: any) {
        if (e.status === 401) throw e
        await clearTokens()
        emitter.emit('auth:logout')
        const err: any = new Error('Session expired')
        err.status = 401
        throw err
      }
    } else {
      emitter.emit('auth:logout')
      const err: any = new Error('Unauthorized')
      err.status = 401
      throw err
    }
  }

  if (!res.ok) {
    let errBody: any = null
    try {
      errBody = await res.json()
    } catch {}
    const err: any = new Error(errBody?.error?.message || errBody?.detail || errBody?.message || `HTTP ${res.status}`)
    err.status = res.status
    err.code = errBody?.error?.code ?? null
    err.body = errBody
    throw err
  }

  const text = await res.text()
  return text ? JSON.parse(text) : null
}

export function get(path: string, config?: RequestConfig) {
  return request('GET', path, undefined, config)
}

export function post(path: string, data?: unknown, config?: RequestConfig) {
  return request('POST', path, data, config)
}

export function patch(path: string, data?: unknown, config?: RequestConfig) {
  return request('PATCH', path, data, config)
}

export function del(path: string, body?: unknown, config?: RequestConfig) {
  return request('DELETE', path, body, config)
}
