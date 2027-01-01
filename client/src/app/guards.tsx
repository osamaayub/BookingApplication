import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getSession } from '@/lib'
import type { LoginState } from '@/types'

/** Goes to the login page, which continues to this page afterwards. */
const LoginFirst = () => {
  const { pathname, state } = useLocation()
  // The start page depends on the kind of user, so the login page picks it.
  const login: LoginState = pathname === '/' ? {} : { next: { path: pathname, state } }
  return <Navigate to="/login" state={login} replace />
}

/** Shows its pages to everyone with an account. */
export const SignedIn = () => {
  const user = getSession()
  if (!user) return <LoginFirst />
  return <Outlet />
}

export const ManagersOnly = () => {
  const user = getSession()
  if (!user) return <LoginFirst />
  return user.isManager ? <Outlet /> : <Navigate to="/" replace />
}
