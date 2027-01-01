import { useEffect } from 'react'
import { clearSession } from '@/lib'

export const LogoutPage = () => {
  useEffect(() => {
    clearSession()
    window.location.href = '/login'
  }, [])
  return null
}
