import BookingsList from '../../pages/Bookings/BookingsList'
import type { Booking } from '../../types'
import { Modal } from '../ui'

interface Props {
  bookings: Booking[]
  onClose: () => void
}

const ViewBookings = ({ bookings, onClose }: Props) => (
  <Modal title="Hotel Bookings" onClose={onClose} className="w-[1200px]">
    <BookingsList bookings={bookings} />
  </Modal>
)

export default ViewBookings
