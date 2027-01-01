import { Modal } from '@/components/ui'
import type { Booking } from '@/types'
import { BookingsList } from './BookingsList'

interface Props {
  bookings: Booking[]
  onClose: () => void
}

export const BookingsModal = ({ bookings, onClose }: Props) => (
  <Modal title="Hotel Bookings" onClose={onClose} className="w-[1200px]">
    <BookingsList bookings={bookings} />
  </Modal>
)
