export interface User {
  id: string
  name: string
  username: string
  email: string
  dob: string
  accessToken: string
  refreshToken: string
  accessTokenExp: string
  refreshTokenExp: string
  isAdmin: boolean
  isManager: boolean
  isBlocked: boolean
  joined: string
}

/** Sent along to the login page, to continue where the visitor was going. */
export interface LoginState {
  next?: { path: string; state: unknown }
}
