import { useQuery } from '@apollo/client'
import type { ReactNode } from 'react'
import { ErrorMessage, Loader } from '../../../components/ui'
import { GET_HOTEL_BOOKINGS } from '../../../graphql/queries/bookingQueries'
import type { Booking, Hotel } from '../../../types'

interface Props {
  hotel: Hotel
  onShowBookings: (bookings: Booking[]) => void
}

const blockClass = 'flex h-full w-full flex-col items-center justify-center border border-[#e2e2e2] p-[26px] hover:shadow-card'
const Stat = ({ value, label }: { value: ReactNode; label: string }) => (
  <>
    <span className="mb-2.5 text-2xl font-bold">{value}</span>
    <span className="text-center text-sm text-[grey]">{label}</span>
  </>
)

const QuickStat = ({ hotel, onShowBookings }: Props) => {
  const { data, error } = useQuery(GET_HOTEL_BOOKINGS, { variables: { id: hotel.id } })

  if (error) return <ErrorMessage message={error.message} />
  if (!data) return <Loader />

  const bookings = data.getHotelBookings
  const earnings = bookings.reduce((total, b) => total + (b.paid ? b.amount : 0), 0)
  const today = new Date().toDateString()
  const todayCount = bookings.filter(b => new Date(b.from).toDateString() === today).length

  return (
    <div className="grid max-w-full grid-cols-[repeat(auto-fit,minmax(160px,1fr))] rounded-md bg-white shadow-card">
      <div className={blockClass}><Stat value={<><span className="text-[10px]">Rs.</span> {earnings}</>} label="Total Earnings" /></div>
      <button type="button" className={blockClass} onClick={() => onShowBookings(bookings)}>
        <Stat value={bookings.length} label="All Bookings (Click)" />
      </button>
      <div className={blockClass}><Stat value={`${hotel.rooms.length} / ${hotel.totalRooms}`} label="Available Rooms" /></div>
      <div className={blockClass}><Stat value={todayCount} label="Bookings For Today" /></div>
    </div>
  )
}

export default QuickStat
