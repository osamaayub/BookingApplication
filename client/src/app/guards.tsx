import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getSession } from '@/lib'
import type { LoginState } from '@/types'

/** Goes to the login page, which continues to this page afterwards. */
const LoginFirst = () => {
  const { pathname, state } = useLocation()
  const login: LoginState = { next: { path: pathname, state } }
  return <Navigate to="/login" state={login} replace />
}

/** Shows its pages to guests and managers. */
export const SignedIn = () => {
  const user = getSession()
  if (!user) return <LoginFirst />
  return user.isManager || !user.isAdmin ? <Outlet /> : <Navigate to="/" replace />
}

export const ManagersOnly = () => {
  const user = getSession()
  if (!user) return <LoginFirst />
  return user.isManager ? <Outlet /> : <Navigate to="/" replace />
}
