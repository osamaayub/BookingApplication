import { ButtonLink, Muted, PageTitle } from '@/components/ui'
import { BookingSummary, Columns, GuestDetails, type StepProps } from './BookingSummary'

export const CustomerInfo = ({ user, room, booking }: StepProps) => (
  <Columns
    left={(
      <>
        <PageTitle>Check your details</PageTitle>
        <Muted className="mt-1 mb-7">The hotel uses these for your booking. You can change them in your account.</Muted>
        <GuestDetails user={user} booking={booking} />
      </>
    )}
    right={(
      <BookingSummary room={room} booking={booking}>
        <ButtonLink to={`/payment/${room.hotel.id}/${room.id}/2`} state={booking} className="w-full">Continue to payment</ButtonLink>
        <ButtonLink to={`/hotel/${room.hotel.id}`} state={{ from: booking.from, to: booking.to, people: booking.people }} variant="secondary" className="w-full">
          Change rooms or dates
        </ButtonLink>
      </BookingSummary>
    )}
  />
)
