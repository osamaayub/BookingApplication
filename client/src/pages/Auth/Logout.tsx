import { useEffect } from 'react'
import { clearSession } from '../../utils/session'

const Logout = () => {
  useEffect(() => {
    clearSession()
    window.location.href = '/login'
  }, [])
  return null
}

export default Logout
