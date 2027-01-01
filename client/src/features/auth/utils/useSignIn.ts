import { useLocation, useNavigate } from 'react-router-dom'
import { openHome, saveSession } from '@/lib'
import type { LoginState, User } from '@/types'

/** Saves the new session and continues where the visitor was going before the login page. */
export const useSignIn = () => {
  const navigate = useNavigate()
  const next = (useLocation().state as LoginState | null)?.next

  return (user: User) => {
    saveSession(user)
    if (next) navigate(next.path, { state: next.state, replace: true })
    else openHome(user)
  }
}
