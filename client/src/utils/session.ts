import type { User } from '../types'

export const getSession = (): User | null => {
  const saved = localStorage.getItem('user')
  if (!saved) return null
  try {
    return JSON.parse(saved) as User
  } catch {
    return null
  }
}

export const saveSession = (user: User): void => {
  localStorage.setItem('user', JSON.stringify(user))
}

/**
 * Saves changed details but keeps the current tokens. The server returns the tokens from
 * sign-up with these, which may have expired.
 */
export const updateSession = (changes: User): void => {
  const current = getSession()
  saveSession(current
    ? { ...changes, accessToken: current.accessToken, refreshToken: current.refreshToken }
    : changes)
}

export const clearSession = (): void => {
  localStorage.removeItem('user')
}

/** Goes to the start page with a full reload, so everything uses the new session. */
export const openHome = (user: User): void => {
  window.location.href = user.isManager ? '/dashboard' : '/'
}

/** The signed-in user, for pages that are only shown after signing in. */
export const requireSession = (): User => {
  const user = getSession()
  if (!user) throw new Error('This page needs a signed-in user.')
  return user
}
