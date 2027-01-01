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
