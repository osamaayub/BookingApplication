import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PageLoader } from '@/components/ui'
import { ForgotPasswordPage, LoginPage, LogoutPage, RegisterPage, ResetPasswordPage } from '@/features/auth'
import { HotelPage } from '@/features/hotels'
import { ExplorePage, HomePage } from '@/features/search'
import { ManagersOnly, SignedIn } from './guards'

// Loaded when first opened, which keeps the first download smaller.
const BookingsPage = lazy(async () => ({ default: (await import('@/features/bookings')).BookingsPage }))
const DashboardPage = lazy(async () => ({ default: (await import('@/features/dashboard')).DashboardPage }))
const PaymentPage = lazy(async () => ({ default: (await import('@/features/payment')).PaymentPage }))
const ProfilePage = lazy(async () => ({ default: (await import('@/features/profile')).ProfilePage }))

export const AppRoutes = () => (
  <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/logout" element={<LogoutPage />} />
      <Route element={<ManagersOnly />}>
        <Route path="/dashboard" element={<DashboardPage />} />
      </Route>
      <Route element={<SignedIn />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore/:location/:checkIn/:checkOut/:people" element={<ExplorePage />} />
        <Route path="/hotel/:id" element={<HotelPage />} />
        <Route path="/payment/:hotelId/:roomId/:step" element={<PaymentPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </Suspense>
)
