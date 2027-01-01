import { useQuery } from '@apollo/client'
import { PageContainer, PageError, PageLoader } from '../../components/ui'
import { GET_USER_BOOKINGS } from '../../graphql/queries/bookingQueries'
import { usePageName } from '../../utils/Context'
import { requireSession } from '../../utils/session'
import BookingsList from './BookingsList'

const Bookings = () => {
  usePageName('Bookings')
  const { data, error } = useQuery(GET_USER_BOOKINGS, {
    variables: { id: requireSession().id },
    fetchPolicy: 'cache-and-network'
  })

  if (error) return <PageError message={error.message} />
  if (!data) return <PageLoader />

  return <PageContainer><BookingsList bookings={data.getUserBookings} /></PageContainer>
}

export default Bookings
