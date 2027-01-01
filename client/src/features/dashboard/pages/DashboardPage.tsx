import { useQuery } from '@apollo/client'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { usePageTitle } from '@/components/layout'
import { Button, ButtonLink, EmptyState, ErrorMessage, Loader, Muted, Page, PageError, PageLoader, PageTitle, SectionTitle } from '@/components/ui'
import { BookingsList, GET_HOTEL_BOOKINGS } from '@/features/bookings'
import { GET_HOTEL, HotelModal, RoomModal } from '@/features/hotels'
import { requireSession } from '@/lib'
import type { Room } from '@/types'
import { Overview } from '../components/Overview'
import { RoomsTable } from '../components/RoomsTable'

type OpenModal = { type: 'hotel' } | { type: 'room'; room?: Room }

export const DashboardPage = () => {
  usePageTitle('Your hotel')
  const [modal, setModal] = useState<OpenModal | null>(null)
  const { data, loading, error } = useQuery(GET_HOTEL, { variables: { id: requireSession().id } })
  const hotel = data?.getHotel
  const bookings = useQuery(GET_HOTEL_BOOKINGS, {
    variables: { id: hotel?.id ?? '' },
    skip: !hotel,
    fetchPolicy: 'cache-and-network'
  })

  if (loading && !data) return <PageLoader />
  if (error) return <PageError message={error.message} />

  const close = () => setModal(null)
  const addRoom = <Button onClick={() => setModal({ type: 'room' })}><Plus size={18} />Add a room</Button>

  if (!hotel) {
    return (
      <Page>
        {modal?.type === 'hotel' && <HotelModal onClose={close} />}
        <EmptyState title="Add your hotel" text="Start with its name, city and number of rooms. Then add the rooms, and guests can book them.">
          <Button onClick={() => setModal({ type: 'hotel' })}>Add your hotel</Button>
        </EmptyState>
      </Page>
    )
  }

  const list = bookings.data?.getHotelBookings

  return (
    <Page>
      {modal?.type === 'room' && <RoomModal hotel={hotel} room={modal.room} onClose={close} />}
      {modal?.type === 'hotel' && <HotelModal hotel={hotel} onClose={close} />}

      <div className="mb-10 flex flex-wrap items-start justify-between gap-5">
        <div>
          <PageTitle>{hotel.name}</PageTitle>
          <Muted className="mt-1">{hotel.location}</Muted>
        </div>
        <div className="flex gap-3">
          <ButtonLink to={`/hotel/${hotel.id}`} variant="secondary">See as a guest</ButtonLink>
          <Button variant="secondary" onClick={() => setModal({ type: 'hotel' })}>Edit hotel</Button>
        </div>
      </div>

      {bookings.error && <ErrorMessage message={bookings.error.message} />}
      {!list && bookings.loading && <Loader />}
      {list && hotel.rooms.length > 0 && <Overview hotel={hotel} bookings={list} />}

      <section className="mt-14">
        <div className="mb-3 flex items-center justify-between gap-4">
          <SectionTitle>Rooms</SectionTitle>
          {hotel.rooms.length > 0 && addRoom}
        </div>
        {hotel.rooms.length > 0
          ? <RoomsTable rooms={hotel.rooms} onEdit={room => setModal({ type: 'room', room })} />
          : <EmptyState title="Add your first room" text="Give it a name, a price and its keys. Guests can only book rooms that have keys.">{addRoom}</EmptyState>}
      </section>

      {list && list.length > 0 && (
        <section className="mt-14">
          <SectionTitle className="mb-4">Bookings</SectionTitle>
          <BookingsList bookings={list} forManager />
        </section>
      )}
    </Page>
  )
}
