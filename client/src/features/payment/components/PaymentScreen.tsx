import { useMutation } from '@apollo/client'
import { useState, type ComponentType, type PropsWithChildren } from 'react'
import { useNavigate } from 'react-router-dom'
import StripeCheckout, { type StripeCheckoutProps, type Token } from 'react-stripe-checkout'
import { Button, Muted, PageTitle, SectionTitle } from '@/components/ui'
import { STRIPE_PK } from '@/config'
import { ADD_BOOKING } from '@/features/bookings'
import { notify } from '@/lib'
import { formatMoney } from '@/utils'
import { MAKE_PAYMENT } from '../api/payment.api'
import { CURRENCY, getTotals } from '../utils/totals'
import { BookingSummary, Columns, type StepProps } from './BookingSummary'

// Opens Stripe's card form when its content is clicked. The package's types leave the content out.
const CardForm = StripeCheckout as ComponentType<PropsWithChildren<StripeCheckoutProps>>

export const PaymentScreen = ({ user, room, booking }: StepProps) => {
  const navigate = useNavigate()
  const [addBooking] = useMutation(ADD_BOOKING)
  const [payAmount] = useMutation(MAKE_PAYMENT)
  const [loading, setLoading] = useState(false)
  // Kept so that retrying after a declined card pays this booking instead of creating another.
  const [savedId, setSavedId] = useState(booking.id)
  const { total } = getTotals(booking)

  const saveBooking = async (): Promise<string> => {
    if (savedId) return savedId
    const { data } = await addBooking({
      variables: {
        from: booking.from,
        to: booking.to,
        roomNumbers: booking.roomNumbers,
        bookedBy: user.id,
        paid: false,
        amount: total,
        people: { children: booking.people.children, adults: booking.people.adults },
        room: room.id,
        hotel: room.hotel.id
      }
    })
    if (!data) throw new Error('The booking could not be saved.')
    setSavedId(data.addBooking.id)
    return data.addBooking.id
  }

  const showConfirmation = (id: string, paid: boolean) => {
    navigate(`/payment/${room.hotel.id}/${room.id}/3`, { state: { ...booking, id, paid, amount: total } })
  }

  const payLater = async () => {
    if (booking.id) {
      navigate('/bookings')
      return
    }
    setLoading(true)
    try {
      showConfirmation(await saveBooking(), false)
    } catch (err) {
      notify.error(err)
      setLoading(false)
    }
  }

  const pay = async (token: Token) => {
    setLoading(true)
    try {
      const bookingId = await saveBooking()
      await payAmount({ variables: { tokenId: token.id, bookingId, bookedBy: user.id } })
      showConfirmation(bookingId, true)
    } catch (err) {
      notify.error(err)
      setLoading(false)
    }
  }

  return (
    <Columns
      left={(
        <>
          <PageTitle>How would you like to pay?</PageTitle>
          <div className="mt-7 space-y-8">
            <div>
              <SectionTitle>By card, now</SectionTitle>
              <Muted className="mt-1 mb-4 max-w-[55ch]">Your card details go straight to Stripe, and this site never sees them.</Muted>
              {loading ? <Button disabled>One moment…</Button> : (
                <CardForm token={pay} stripeKey={STRIPE_PK} name={room.hotel.name} email={user.email} currency={CURRENCY} amount={total * 100}>
                  <Button>Pay {formatMoney(total)} by card</Button>
                </CardForm>
              )}
            </div>
            <div className="border-t border-line pt-8">
              <SectionTitle>Later</SectionTitle>
              <Muted className="mt-1 mb-4 max-w-[55ch]">
                {booking.id ? 'Your room stays booked. You can pay from your bookings at any time.' : 'Your room is booked now, and you can pay from your bookings at any time.'}
              </Muted>
              <Button variant="secondary" disabled={loading} onClick={payLater}>{booking.id ? 'Back to your bookings' : 'Book and pay later'}</Button>
            </div>
          </div>
        </>
      )}
      right={<BookingSummary room={room} booking={booking} />}
    />
  )
}
