import { useMutation } from '@apollo/client'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StripeCheckout, { type Token } from 'react-stripe-checkout'
import { Button, Loader, Text } from '../../components/ui'
import { ADD_BOOKING } from '../../graphql/mutations/bookingMutation'
import { MAKE_PAYMENT } from '../../graphql/mutations/paymentMutation'
import { notify } from '../../utils/notify'
import { CURRENCY, getTotals, STRIPE_PK } from '../../utils/payment'
import { Actions, BookingDetails, Columns, CustomerDetails, PaymentDetails, type StepProps } from './BookingSummary'

const PaymentScreen = ({ user, room, booking }: StepProps) => {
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
    <>
      {loading ? <Loader /> : (
        <Columns
          left={<><CustomerDetails user={user} booking={booking} /><div className="mt-5"><BookingDetails room={room} booking={booking} /></div></>}
          right={(
            <>
              <PaymentDetails booking={booking} />
              <StripeCheckout token={pay} stripeKey={STRIPE_PK} name="" currency={CURRENCY} amount={total * 100} />
              <Text className="mt-4 text-[grey]">*You can also pay later</Text>
            </>
          )}
        />
      )}
      <Actions>
        <Button disabled={loading} onClick={() => navigate(`/payment/${room.hotel.id}/${room.id}/1`, { state: booking })}>Go Back</Button>
        <Button disabled={loading} onClick={payLater}>Pay Later</Button>
      </Actions>
    </>
  )
}

export default PaymentScreen
