import { useQuery } from '@apollo/client'
import { useLocation, useParams } from 'react-router-dom'
import { usePageName } from '@/components/layout'
import { PageContainer, PageError, PageLoader } from '@/components/ui'
import type { SearchParams } from '@/types'
import { GET_HOTEL_BY_ID } from '../api/hotel.api'
import { HotelDetails, ManagerView } from '../components/HotelDetails'

export const HotelPage = () => {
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
