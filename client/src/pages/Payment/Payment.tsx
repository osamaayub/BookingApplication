import { useQuery } from '@apollo/client'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { PageContainer, PageError, PageLoader } from '../../components/ui'
import { GET_ROOM } from '../../graphql/queries/roomQueries'
import type { PayableBooking } from '../../types'
import { usePageName } from '../../utils/Context'
import { requireSession } from '../../utils/session'
import type { StepProps } from './BookingSummary'
import BookingConfirmed from './BookingConfirmed'
import CustomerInfo from './CustomerInfo'
import PaymentScreen from './PaymentScreen'
import ProgressBar from './ProgressBar'

const Payment = () => {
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

export default Payment
