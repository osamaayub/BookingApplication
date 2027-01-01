import { useQuery } from '@apollo/client'
import { usePageTitle } from '@/components/layout'
import { ButtonLink, EmptyState, Page, PageError, PageLoader, PageTitle } from '@/components/ui'
import { requireSession } from '@/lib'
import { GET_USER_BOOKINGS } from '../api/booking.api'
import { BookingsList } from '../components/BookingsList'

export const BookingsPage = () => {
  usePageTitle('Your bookings')
  const { data, error } = useQuery(GET_USER_BOOKINGS, {
    variables: { id: requireSession().id },
    fetchPolicy: 'cache-and-network'
  })

  if (error) return <PageError message={error.message} />
  if (!data) return <PageLoader />

  return (
    <Page>
      <PageTitle className="mb-6">Your bookings</PageTitle>
      {data.getUserBookings.length > 0
        ? <BookingsList bookings={data.getUserBookings} />
        : (
          <EmptyState title="No bookings yet" text="Your stays appear here after you book a room.">
            <ButtonLink to="/">Find a hotel</ButtonLink>
          </EmptyState>
        )}
    </Page>
  )
}
