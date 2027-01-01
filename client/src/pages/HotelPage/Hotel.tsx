import { useQuery } from '@apollo/client'
import { useLocation, useParams } from 'react-router-dom'
import { PageContainer, PageError, PageLoader } from '../../components/ui'
import { GET_HOTEL_BY_ID } from '../../graphql/queries/hotelQueries'
import type { SearchParams } from '../../types'
import { usePageName } from '../../utils/Context'
import { HotelDetails, ManagerView } from './HotelDetails'

const Hotel = () => {
  const { id = '' } = useParams()
  const state = useLocation().state as SearchParams | { view: 'manager' } | null
  const { data, loading, error } = useQuery(GET_HOTEL_BY_ID, { variables: { id } })
  const hotel = data?.getHotelByID
  usePageName(hotel?.name)

  if (loading) return <PageLoader />
  if (error) return <PageError message={error.message} />
  if (!hotel) return <PageError message="Hotel not found." />
  if (!state) return <PageError message="Booking info not found." />

  return (
    <PageContainer className="mx-auto max-w-[1200px]">
      {'view' in state ? <ManagerView hotel={hotel} /> : <HotelDetails hotel={hotel} params={state} />}
    </PageContainer>
  )
}

export default Hotel
