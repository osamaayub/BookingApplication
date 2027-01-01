import { useMutation } from '@apollo/client'
import { CalendarX2, Ellipsis } from 'lucide-react'
import { cn, IconButton } from '../../components/ui'
import { CANCEL_BOOKING } from '../../graphql/mutations/bookingMutation'
import { GET_HOTEL_BOOKINGS, GET_USER_BOOKINGS } from '../../graphql/queries/bookingQueries'
import type { Booking } from '../../types'
import { getDate } from '../../utils/format'
import { notify } from '../../utils/notify'

interface Props {
  booking: Booking
  onOpen: () => void
  /** Old bookings can no longer be cancelled. */
  isOld?: boolean
}

const BookingCard = ({ booking, onOpen, isOld }: Props) => {
  const { hotel, room, from, to, bookedOn, amount, paid } = booking
  const [cancelBooking, { loading }] = useMutation(CANCEL_BOOKING, {
    variables: { id: booking.id },
    refetchQueries: [GET_USER_BOOKINGS, GET_HOTEL_BOOKINGS],
    awaitRefetchQueries: true
  })

  const cancel = () => cancelBooking()
    .then(() => notify.success('Canceled booking.'))
    .catch(notify.error)

  return (
    <div className="max-w-full rounded-md bg-white p-3.5 shadow-card">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="truncate text-xl font-bold">{hotel.location}, {hotel.name}</p>
          <p className={cn('mt-1.5 w-fit rounded bg-[#f16d59] p-1.5 text-sm text-white', paid && 'bg-[#5fffc5] text-[#008d5a]')}>
            {paid ? 'Paid' : 'Not Paid'}
          </p>
        </div>
        <div className="flex shrink-0">
          <IconButton aria-label="Booking details" className="bg-brand text-white" onClick={onOpen}><Ellipsis /></IconButton>
          {!isOld && (
            <IconButton aria-label="Cancel booking" className="bg-brand text-white disabled:opacity-50" disabled={loading} onClick={cancel}><CalendarX2 /></IconButton>
          )}
        </div>
      </div>
      <div className="mt-4 text-sm text-[grey]">
        <p>{room.name}</p>
        <p>From {getDate(from)} - To {getDate(to)}</p>
        <p>Booked On: {getDate(bookedOn)}</p>
        <p>Amount: Rs. {amount}</p>
      </div>
    </div>
  )
}

export default BookingCard
