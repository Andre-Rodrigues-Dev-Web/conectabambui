import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { tokenStorage } from '@/services/http/tokenStorage'

const envBaseURL = import.meta.env.VITE_API_BASE_URL as string | undefined
const baseURL = import.meta.env.DEV ? '/api/v1' : envBaseURL ?? '/api/v1'
export const AUTH_UNAUTHORIZED_EVENT = 'cb.auth.unauthorized'

const authBypassPaths = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout']

function getRequestUrl(config: Pick<InternalAxiosRequestConfig, 'url'> | undefined) {
  return config?.url ?? ''
}

function shouldBypassAuth(config: Pick<InternalAxiosRequestConfig, 'url'> | undefined) {
  const url = getRequestUrl(config)
  return authBypassPaths.some((path) => url.endsWith(path))
}

function clearSessionAndNotify() {
  tokenStorage.clear()
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
  }
}

export const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
  timeout: 20000,
})

const refreshClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
})

let refreshPromise: Promise<void> | null = null

function attachAccessToken(config: InternalAxiosRequestConfig) {
  const tokens = tokenStorage.get()
  if (tokens?.accessToken && !shouldBypassAuth(config)) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${tokens.accessToken}`
  }
  return config
}

api.interceptors.request.use(attachAccessToken)

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const status = error.response?.status
    const originalRequest = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined

    if (!originalRequest || status !== 401) {
      return Promise.reject(error)
    }

    if (shouldBypassAuth(originalRequest)) {
      return Promise.reject(error)
    }

    if (originalRequest._retry) {
      clearSessionAndNotify()
      return Promise.reject(error)
    }

    const tokens = tokenStorage.get()
    if (!tokens?.refreshToken) {
      clearSessionAndNotify()
      return Promise.reject(error)
    }

    originalRequest._retry = true

    refreshPromise ??= (async () => {
      const response = await refreshClient.post('/auth/refresh', {
        refreshToken: tokens.refreshToken,
      })

      const payload = response.data as {
        ok: boolean
        data?:
          | { accessToken: string; refreshToken: string; expiresIn: number }
          | { tokens: { accessToken: string; refreshToken: string; expiresIn: number } }
      }

      const nextTokens =
        payload.data && 'tokens' in payload.data ? payload.data.tokens : payload.data

      if (!payload.ok || !nextTokens) throw new Error('Falha ao atualizar sessão')

      const expiresAt = Date.now() + nextTokens.expiresIn * 1000
      tokenStorage.set({
        accessToken: nextTokens.accessToken,
        refreshToken: nextTokens.refreshToken,
        expiresAt,
      })
    })()
      .catch((e) => {
        clearSessionAndNotify()
        throw e
      })
      .finally(() => {
        refreshPromise = null
      })

    await refreshPromise
    return api(originalRequest)
  },
)

export function isApiError(error: unknown): error is AxiosError {
  return axios.isAxiosError(error)
}
