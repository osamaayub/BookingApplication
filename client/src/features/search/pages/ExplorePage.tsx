import { useQuery } from '@apollo/client'
import { useLocation, useParams } from 'react-router-dom'
import { usePageName } from '@/components/layout'
import { ErrorMessage, Heading, PageContainer, PageLoader } from '@/components/ui'
import type { SearchParams } from '@/types'
import { SEARCH_HOTELS } from '../api/search.api'
import { HotelCard } from '../components/HotelCard'
import { SearchSidebar } from '../components/SearchSidebar'

export const ExplorePage = () => {
  usePageName('Explore')
  const { location = '', checkIn = '', checkOut = '', people = '0' } = useParams()
  const state = useLocation().state as SearchParams | null

  // A shared link has no state. Its address only has the total, so everyone counts as an adult.
  const params = state ?? { from: checkIn, to: checkOut, location, people: { children: 0, adults: Number(people) } }

  const { data, loading, error } = useQuery(SEARCH_HOTELS, {
    variables: { location, from: checkIn, to: checkOut, occupancy: Number(people) }
  })

  if (loading) return <PageLoader />

  return (
    <PageContainer>
      <SearchSidebar key={`${location}${checkIn}${checkOut}${people}`} params={params} />
      <div className="ml-auto w-[calc(100vw-510px)] max-[1000px]:mt-[30px] max-[1000px]:w-full">
        {error && <ErrorMessage message={error.message} />}
        {data?.searchHotels.map(({ hotel }) => <HotelCard key={hotel.id} hotel={hotel} params={params} />)}
        {data?.searchHotels.length === 0 && <Heading className="text-center text-[grey]">No Hotels Found</Heading>}
      </div>
    </PageContainer>
  )
}
