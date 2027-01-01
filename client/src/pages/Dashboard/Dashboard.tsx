import { useQuery } from '@apollo/client'
import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import placeholder from '../../assets/hotel.png'
import HotelModal from '../../components/Modals/HotelModal'
import RoomModal from '../../components/Modals/RoomModal'
import ViewBookings from '../../components/Modals/ViewBookings'
import { PageContainer, PageError, PageLoader } from '../../components/ui'
import { GET_HOTEL } from '../../graphql/queries/hotelQueries'
import type { Booking, Room } from '../../types'
import { usePageName } from '../../utils/Context'
import { getDate } from '../../utils/format'
import { requireSession } from '../../utils/session'
import RoomsList from './RoomsList'
import QuickStat from './Stats/QuickStat'

type OpenModal = { type: 'hotel' } | { type: 'room'; room?: Room } | { type: 'bookings'; bookings: Booking[] }

const Dashboard = () => {
  usePageName('Dashboard')
  const [modal, setModal] = useState<OpenModal | null>(null)
  const { data, loading, error } = useQuery(GET_HOTEL, { variables: { id: requireSession().id } })

  if (loading && !data) return <PageLoader />
  if (error) return <PageError message={error.message} />
  const hotel = data?.getHotel
  if (!hotel) return <PageError message="You have not added a hotel yet." />

  const close = () => setModal(null)
  const controlClass = 'flex w-full flex-col items-center bg-[#0000009c] p-2.5 hover:bg-[#383838]'

  return (
    <PageContainer>
      {modal?.type === 'room' && <RoomModal hotel={hotel} room={modal.room} onClose={close} />}
      {modal?.type === 'hotel' && <HotelModal hotel={hotel} onClose={close} />}
      {modal?.type === 'bookings' && <ViewBookings bookings={modal.bookings} onClose={close} />}
      <div className="mb-5">
        <QuickStat hotel={hotel} onShowBookings={bookings => setModal({ type: 'bookings', bookings })} />
      </div>
      <div className="grid grid-cols-[1fr_2fr] gap-4 max-[1000px]:block">
        <div
          className="relative h-[360px] overflow-hidden rounded-[10px] bg-[grey] bg-cover bg-center bg-no-repeat text-white"
          style={{ backgroundImage: `url(${hotel.image || placeholder})` }}
        >
          <div className="absolute inset-0 space-y-2.5 bg-[#00000066] p-4 [&>*]:w-4/5 [&>*]:truncate">
            <h1 className="text-[32px] font-bold">{hotel.name}</h1>
            <p>{hotel.location}</p>
            <p className="line-clamp-2 !whitespace-normal">{hotel.description}</p>
            <p>Total Rooms : <b>{hotel.totalRooms}</b></p>
            <p>Added on : <b>{getDate(hotel.addedOn)}</b></p>
            <p>Manager: <b>{hotel.manager.name}</b></p>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex justify-between text-sm">
            <button type="button" className={controlClass} onClick={() => setModal({ type: 'room' })}><Plus className="mb-3" />Create Room</button>
            <button type="button" className={controlClass} onClick={() => setModal({ type: 'hotel' })}><Pencil className="mb-3" />Edit Hotel</button>
          </div>
        </div>
        <RoomsList rooms={hotel.rooms} onEdit={room => setModal({ type: 'room', room })} />
      </div>
    </PageContainer>
  )
}

export default Dashboard
