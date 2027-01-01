import { useLocation, useNavigate } from 'react-router-dom'
import { openHome, saveSession } from '@/lib'
import type { LoginState, User } from '@/types'

/** Where the visitor was going before the login page, and how to continue there. */
export const useNextPage = () => {
  const navigate = useNavigate()
  const next = (useLocation().state as LoginState | null)?.next

  return {
    isBooking: Boolean(next?.path.startsWith('/payment')),
    signIn: (user: User) => {
      saveSession(user)
      if (next) navigate(next.path, { state: next.state, replace: true })
      else openHome(user)
    }
  }
}
