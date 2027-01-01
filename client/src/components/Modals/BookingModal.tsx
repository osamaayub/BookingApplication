import { useNavigate } from 'react-router-dom'
import type { Booking } from '../../types'
import { getDate, getEasyDate } from '../../utils/format'
import { Button, ButtonsRow, Modal, RoomNumber, Text } from '../ui'

interface Props {
  booking: Booking
  onClose: () => void
}

const DateText = ({ label, date }: { label: string; date: string }) => (
  <Text title={getEasyDate(date)}>{label}: <span>{getDate(date)}</span></Text>
)

const BookingModal = ({ booking, onClose }: Props) => {
  const navigate = useNavigate()

  return (
    <Modal title="Booking Details" onClose={onClose}>
      <Text>Booked By: <span>{booking.bookedBy.name}</span></Text>
      <Text>Username: <span>{booking.bookedBy.username}</span></Text>
      <DateText label="Booked On" date={booking.bookedOn} />
      <div className="my-5 flex justify-between gap-4 border-y border-line py-5">
        <div className="basis-[46%]">
          <Text>Hotel: <span>{booking.hotel.name}</span></Text>
          <Text>Location: <span>{booking.location}</span></Text>
          <Text>Room: <span>{booking.room.name}</span></Text>
          <DateText label="From" date={booking.from} />
          <DateText label="To" date={booking.to} />
          <Text>Duration: <span>{booking.days} {booking.days === 1 ? 'Day' : 'Days'}</span></Text>
        </div>
        <div className="basis-[46%]">
          <Text>Rooms: {booking.roomNumbers.map(n => <RoomNumber key={n}>{n}</RoomNumber>)}</Text>
          <Text>Number of persons: <span>{booking.numOfPeople}</span></Text>
          <Text>Adults: <span>{booking.people.adults}</span></Text>
          <Text>Children: <span>{booking.people.children}</span></Text>
        </div>
      </div>
      <Text>Room Price: <span>Rs. {booking.room.price}</span></Text>
      <Text>Amount {booking.paid ? 'Paid' : 'To Be Paid'}: <span>Rs. {booking.amount}</span></Text>
      <Text>Payment Status: <span>{booking.paid ? 'Paid' : 'Not Paid'}</span></Text>
      <ButtonsRow>
        <Button onClick={() => navigate(`/hotel/${booking.hotel.id}`, { state: { view: 'manager' } })}>View Hotel & Room</Button>
        {!booking.paid && (
          <Button onClick={() => navigate(`/payment/${booking.hotel.id}/${booking.room.id}/1`, { state: booking })}>Pay Now</Button>
        )}
      </ButtonsRow>
    </Modal>
  )
}

export default BookingModal
