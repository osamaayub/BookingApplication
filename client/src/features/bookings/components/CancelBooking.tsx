import { useMutation } from '@apollo/client'
import { ConfirmModal } from '@/components/ui'
import { notify } from '@/lib'
import type { Booking } from '@/types'
import { formatStay } from '@/utils'
import { CANCEL_BOOKING, GET_HOTEL_BOOKINGS, GET_USER_BOOKINGS } from '../api/booking.api'

interface Props {
  booking: Booking
  onClose: () => void
}

export const CancelBooking = ({ booking, onClose }: Props) => {
  const [cancelBooking, { loading }] = useMutation(CANCEL_BOOKING, {
    variables: { id: booking.id },
    refetchQueries: [GET_USER_BOOKINGS, GET_HOTEL_BOOKINGS],
    awaitRefetchQueries: true
  })

  const cancel = () => cancelBooking()
    .then(() => notify.success('Booking cancelled'))
    .catch(notify.error)
    .finally(onClose)

  return (
    <ConfirmModal
      title="Cancel this booking?"
      text={`${booking.hotel.name}, ${formatStay(booking.from, booking.to)}. The room goes back to other guests.${booking.paid ? ' The payment is not refunded automatically, so contact the hotel about it.' : ''}`}
      action="Cancel booking"
      dismiss="Keep booking"
      busy={loading}
      onConfirm={cancel}
      onClose={onClose}
    />
  )
}
