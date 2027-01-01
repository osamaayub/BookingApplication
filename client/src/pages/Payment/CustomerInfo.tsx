import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui'
import { Actions, BookingDetails, Columns, CustomerDetails, type StepProps } from './BookingSummary'

const CustomerInfo = ({ user, room, booking }: StepProps) => {
  const navigate = useNavigate()
  const { hotel } = room

  // A saved booking was opened from the bookings page; a new one from the hotel page.
  const goBack = () => (booking.id ? navigate('/bookings') : navigate(`/hotel/${hotel.id}`, {
    state: { from: booking.from, to: booking.to, people: booking.people }
  }))

  return (
    <>
      <Columns
        left={<CustomerDetails user={user} booking={booking} />}
        right={<BookingDetails room={room} booking={booking} />}
      />
      <Actions>
        <Button onClick={goBack}>Go Back</Button>
        <Button onClick={() => navigate(`/payment/${hotel.id}/${room.id}/2`, { state: booking })}>Confirm</Button>
      </Actions>
    </>
  )
}

export default CustomerInfo
