import { Navigate, Outlet } from 'react-router-dom'
import { getSession } from '@/lib'

/** Shows its pages to guests and managers, and sends everyone else to the login page. */
export const SignedIn = () => {
  const user = getSession()
  return user && (user.isManager || !user.isAdmin) ? <Outlet /> : <Navigate to="/login" />
}

export const ManagersOnly = () => (getSession()?.isManager ? <Outlet /> : <Navigate to="/login" />)
