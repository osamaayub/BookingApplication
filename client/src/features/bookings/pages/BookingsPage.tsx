import { useQuery } from '@apollo/client'
import { usePageName } from '@/components/layout'
import { PageContainer, PageError, PageLoader } from '@/components/ui'
import { requireSession } from '@/lib'
import { GET_USER_BOOKINGS } from '../api/booking.api'
import { BookingsList } from '../components/BookingsList'

export const BookingsPage = () => {
  usePageName('Bookings')
  const { data, error } = useQuery(GET_USER_BOOKINGS, {
    variables: { id: requireSession().id },
    fetchPolicy: 'cache-and-network'
  })

  if (error) return <PageError message={error.message} />
  if (!data) return <PageLoader />

  return <PageContainer><BookingsList bookings={data.getUserBookings} /></PageContainer>
}
