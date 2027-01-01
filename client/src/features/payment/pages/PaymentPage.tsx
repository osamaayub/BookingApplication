import { useQuery } from '@apollo/client'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { usePageName } from '@/components/layout'
import { PageContainer, PageError, PageLoader } from '@/components/ui'
import { GET_ROOM } from '@/features/hotels'
import { requireSession } from '@/lib'
import type { PayableBooking } from '@/types'
import { BookingConfirmed } from '../components/BookingConfirmed'
import type { StepProps } from '../components/BookingSummary'
import { CustomerInfo } from '../components/CustomerInfo'
import { PaymentScreen } from '../components/PaymentScreen'
import { ProgressBar } from '../components/ProgressBar'

export const PaymentPage = () => {
  usePageName('Payment')
  const { roomId = '', step } = useParams()
  const booking = useLocation().state as PayableBooking | null
  const { data, loading, error } = useQuery(GET_ROOM, { variables: { id: roomId } })

  if (loading) return <PageLoader />
  if (error) return <PageError message={error.message} />
  if (!booking) return <Navigate to="/" />
  if (!data?.getRoom) return <PageError message="Room not found." />

  const props: StepProps = { user: requireSession(), room: data.getRoom, booking }

  return (
    <PageContainer>
      <ProgressBar step={Number(step)} />
      {step === '1' && <CustomerInfo {...props} />}
      {step === '2' && <PaymentScreen {...props} />}
      {step === '3' && <BookingConfirmed {...props} />}
    </PageContainer>
  )
}
