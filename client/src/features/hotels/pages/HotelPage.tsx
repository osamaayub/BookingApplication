import { useQuery } from '@apollo/client'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { Photo } from '@/components'
import { usePageTitle } from '@/components/layout'
import { ButtonLink, EmptyState, ErrorMessage, Loader, Muted, Page, PageError, PageLoader, PageTitle, SectionTitle } from '@/components/ui'
import { countPeople, defaultStay, StayFields } from '@/features/search'
import type { Stay } from '@/types'
import { GET_HOTEL_BY_ID } from '../api/hotel.api'
import { GET_AVAILABLE_ROOMS } from '../api/room.api'
import { RoomSection } from '../components/RoomSection'

export const HotelPage = () => {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  // Kept with the page in the browser history, so going back from the checkout restores it.
  const stay = (useLocation().state as Stay | null) ?? defaultStay()
  const setStay = (changed: Stay) => navigate('.', { state: changed, replace: true })

  const { data, loading, error } = useQuery(GET_HOTEL_BY_ID, { variables: { id } })
  const rooms = useQuery(GET_AVAILABLE_ROOMS, {
    variables: { hotelId: id, from: stay.from, to: stay.to, occupancy: countPeople(stay.people) },
    fetchPolicy: 'cache-and-network'
  })
  const hotel = data?.getHotelByID
  usePageTitle(hotel?.name)

  if (loading) return <PageLoader />
  if (error) return <PageError message={error.message} />
  if (!hotel) return <PageError message="This hotel does not exist any more."><ButtonLink to="/">Find another hotel</ButtonLink></PageError>

  const available = rooms.data?.getAvailableRooms ?? rooms.previousData?.getAvailableRooms

  return (
    <Page>
      <PageTitle>{hotel.name}</PageTitle>
      <Muted className="mt-1">{hotel.location}</Muted>
      <Photo src={hotel.image} alt={hotel.name} className="mt-5 h-[380px] max-md:h-60" />
      <div className="mt-7 grid grid-cols-[1fr_auto] gap-x-16 gap-y-5 max-md:grid-cols-1">
        <p className="max-w-[68ch] leading-relaxed">{hotel.description}</p>
        <div className="text-[15px]">
          <p className="font-semibold">Questions?</p>
          <p>Ask {hotel.manager.name}, the manager</p>
          <a href={`mailto:${hotel.manager.email}`} className="text-plum underline underline-offset-4">{hotel.manager.email}</a>
        </div>
      </div>

      <section className="mt-12">
        <SectionTitle>Rooms</SectionTitle>
        <div className="my-5 grid grid-cols-3 gap-4 rounded-md bg-mist p-5 max-sm:grid-cols-2">
          <StayFields stay={stay} onChange={setStay} />
        </div>
        {rooms.error && <ErrorMessage message={rooms.error.message} />}
        {!available && rooms.loading && <Loader />}
        {available && available.length > 0 && (
          <ul className={rooms.loading ? 'opacity-60' : undefined}>
            {available.map(({ room, roomNumbers }) => (
              <RoomSection
                key={room.id}
                // The available rooms only have the free numbers, and the rack shows the others too.
                room={{ ...room, roomNumbers: hotel.rooms.find(r => r.id === room.id)?.roomNumbers ?? roomNumbers }}
                hotelId={hotel.id}
                free={roomNumbers}
                stay={stay}
              />
            ))}
          </ul>
        )}
        {available?.length === 0 && <EmptyState title="No rooms yet" text="This hotel has not added its rooms. Please come back later." />}
      </section>
    </Page>
  )
}
