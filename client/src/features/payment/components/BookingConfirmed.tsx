import { ButtonLink, Muted, PageTitle, Status } from '@/components/ui'
import { BookingSummary, Columns, GuestDetails, type StepProps } from './BookingSummary'

export const BookingConfirmed = ({ user, room, booking }: StepProps) => (
  <Columns
    left={(
      <>
        <PageTitle>Your {booking.roomNumbers.length > 1 ? 'rooms are' : 'room is'} booked</PageTitle>
        <Muted className="mt-1 mb-7">
          {booking.paid ? 'The payment went through. Show this booking when you arrive.' : 'Show this booking when you arrive. You can still pay online from your bookings.'}
        </Muted>
        <GuestDetails user={user} booking={booking} />
        <p className="mt-6"><Status good={booking.paid}>{booking.paid ? 'Paid' : 'Not paid yet'}</Status></p>
        <ButtonLink to="/bookings" className="mt-8">See your bookings</ButtonLink>
      </>
    )}
    right={<BookingSummary room={room} booking={booking} />}
  />
)
