import { useMutation, useQuery } from '@apollo/client'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Header from './components/Header/Header'
import MainMenu from './components/MainMenu/MainMenu'
import { PageLoader } from './components/ui'
import { GENERATE_TOKEN } from './graphql/mutations/userMutations'
import { GET_USER } from './graphql/queries/userQueries'
import Login from './pages/Auth/Login'
import Logout from './pages/Auth/Logout'
import Register from './pages/Auth/Register'
import Explore from './pages/Explore/Explore'
import Home from './pages/Home/Home'
import Hotel from './pages/HotelPage/Hotel'
import { GlobalContext } from './utils/Context'
import { clearSession, getSession, saveSession } from './utils/session'

const Dashboard = lazy(() => import('./pages/Dashboard/Dashboard'))
const Bookings = lazy(() => import('./pages/Bookings/Bookings'))
const Profile = lazy(() => import('./pages/Profile/Profile'))
const Payment = lazy(() => import('./pages/Payment/Payment'))

/** Shows its pages to guests and managers, and sends everyone else to the login page. */
const SignedIn = () => {
  const user = getSession()
  return user && (user.isManager || !user.isAdmin) ? <Outlet /> : <Navigate to="/login" />
}

const ManagersOnly = () => (getSession()?.isManager ? <Outlet /> : <Navigate to="/login" />)

/** Gets a new access token when the saved one has expired. */
const useTokenRefresh = () => {
  const user = getSession()
  const { error } = useQuery(GET_USER, { variables: { id: user?.id ?? '' }, skip: !user })
  const [generateToken] = useMutation(GENERATE_TOKEN)
  const refreshToken = user?.refreshToken

  useEffect(() => {
    if (error?.message !== 'Unauthenticated user!' || !refreshToken) return
    generateToken({ variables: { refreshToken } })
      .then(({ data }) => { if (data) saveSession(data.generateToken) })
      .catch(err => {
        // The refresh token is no longer valid either, so the user has to sign in again.
        if (err instanceof Error && err.message === 'Unauthorized!') {
          clearSession()
          window.location.href = '/login'
        }
      })
  }, [error, refreshToken, generateToken])
}

const App = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [page, setPage] = useState('Home')
  const state = useMemo(() => ({ menuOpen, setMenuOpen, setPage }), [menuOpen])
  useTokenRefresh()

  return (
    <GlobalContext.Provider value={state}>
      <ToastContainer />
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Header page={page} />
        <MainMenu />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
            <Route path="/logout" element={<Logout />} />
            <Route element={<ManagersOnly />}>
              <Route path="/dashboard" element={<Dashboard />} />
            </Route>
            <Route element={<SignedIn />}>
              <Route path="/" element={<Home />} />
              <Route path="/explore/:location/:checkIn/:checkOut/:people" element={<Explore />} />
              <Route path="/hotel/:id" element={<Hotel />} />
              <Route path="/payment/:hotelId/:roomId/:step" element={<Payment />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </GlobalContext.Provider>
  )
}

export default App
