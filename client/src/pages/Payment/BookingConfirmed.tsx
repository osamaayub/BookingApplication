import { CircleCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Text } from '../../components/ui'
import { Actions, BookingDetails, Columns, CustomerDetails, PaymentDetails, type StepProps } from './BookingSummary'

const BookingConfirmed = ({ user, room, booking }: StepProps) => {
  const navigate = useNavigate()

  return (
    <>
      <div className="mx-auto mt-20 mb-2.5 flex max-w-[1200px] items-center justify-center border border-line p-5">
        <CircleCheck size={48} className="mr-2.5 fill-[#21c179] text-white" />
        <p className="text-[26px] font-bold">Booking Confirmed</p>
      </div>
      <Columns
        className="mt-5"
        left={<><CustomerDetails user={user} booking={booking} /><div className="mt-5"><BookingDetails room={room} booking={booking} /></div></>}
        right={<><PaymentDetails booking={booking} /><Text>Payment Status: <span>{booking.paid ? 'Paid' : 'Not Paid'}</span></Text></>}
      />
      <Actions><Button className="ml-auto" onClick={() => navigate('/bookings')}>Your Bookings</Button></Actions>
    </>
  )
}

export default BookingConfirmed
