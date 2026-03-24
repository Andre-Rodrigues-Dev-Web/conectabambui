export type AuthTokens = {
  accessToken: string
  refreshToken: string
  expiresAt: number
}

const storageKey = 'cb.auth.tokens.v1'
const expirySkewMs = 30_000

function isAuthTokens(value: unknown): value is AuthTokens {
  if (!value || typeof value !== 'object') return false

  const candidate = value as Partial<AuthTokens>
  return (
    typeof candidate.accessToken === 'string' &&
    candidate.accessToken.trim().length > 0 &&
    typeof candidate.refreshToken === 'string' &&
    candidate.refreshToken.trim().length > 0 &&
    typeof candidate.expiresAt === 'number' &&
    Number.isFinite(candidate.expiresAt)
  )
}

function safeStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  const candidate = window.localStorage
  if (!candidate) return null
  if (typeof candidate.getItem !== 'function') return null
  if (typeof candidate.setItem !== 'function') return null
  if (typeof candidate.removeItem !== 'function') return null
  return candidate
}

export const tokenStorage = {
  get(): AuthTokens | null {
    const storage = safeStorage()
    if (!storage) return null
    const raw = storage.getItem(storageKey)
    if (!raw) return null

    try {
      const parsed = JSON.parse(raw) as unknown
      if (!isAuthTokens(parsed)) {
        storage.removeItem(storageKey)
        return null
      }
      return parsed
    } catch {
      storage.removeItem(storageKey)
      return null
    }
  },
  isExpired(tokens: AuthTokens | null | undefined) {
    if (!tokens) return true
    return tokens.expiresAt <= Date.now() + expirySkewMs
  },
  getUsable(): AuthTokens | null {
    const tokens = this.get()
    if (this.isExpired(tokens)) return null
    return tokens
  },
  set(tokens: AuthTokens) {
    const storage = safeStorage()
    if (!storage) return
    storage.setItem(storageKey, JSON.stringify(tokens))
  },
  clear() {
    const storage = safeStorage()
    if (!storage) return
    storage.removeItem(storageKey)
  },
}
