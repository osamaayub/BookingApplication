import { GraphQLID, GraphQLNonNull } from 'graphql'
import Stripe from 'stripe'
import Booking from '../../models/Booking'
import { requireSelf } from '../../utils/access'
import { CURRENCY, getStripe } from '../../utils/payment'
import { field } from '../field'
import { BookingType } from '../Type'

interface PayArgs {
    tokenId: string
    bookingId: string
    bookedBy: string
}

// Card errors are written for the customer; anything else is logged and kept private.
const paymentError = (err: unknown): Error => {
    const { type, code, message } = err as Partial<Stripe.StripeError>
    if (type === 'StripeCardError' && message) return new Error(message)
    console.error('Stripe error:', type, code, message)
    return new Error('Payment failed.')
}

export const payAmount = field<PayArgs>({
    type: BookingType,
    args: {
        tokenId: { type: new GraphQLNonNull(GraphQLID) },
        bookingId: { type: new GraphQLNonNull(GraphQLID) },
        bookedBy: { type: new GraphQLNonNull(GraphQLID) }
    },
    async resolve(parent, { tokenId, bookingId, bookedBy }, req) {
        const user = await requireSelf(req, bookedBy)
        if (!tokenId) throw new Error('Token ID is not given.')
        const stripe = getStripe()
        const booking = await Booking.findById(bookingId)
        if (!booking) throw new Error('Booking not found.')
        if (String(booking.bookedBy) !== String(user._id)) throw new Error('This booking belongs to another user.')
        if (booking.paid) throw new Error('This booking is already paid.')

        // Same booking and card token means the same payment, so a repeated request cannot charge twice.
        const key = `booking-${booking._id}-${tokenId}`

        let charge: Stripe.Charge
        try {
            const customer = await stripe.customers.create({
                email: user.email,
                source: tokenId
            }, { idempotencyKey: `${key}-customer` })

            charge = await stripe.charges.create({
                amount: Math.round(booking.amount * 100),
                currency: CURRENCY,
                customer: customer.id,
                receipt_email: user.email,
                description: `Booking ${booking._id}`,
                metadata: { bookingId: String(booking._id) }
            }, { idempotencyKey: `${key}-charge` })
        } catch (err) {
            throw paymentError(err)
        }

        if (!charge.paid) throw new Error('Payment failed.')

        return Booking.findByIdAndUpdate(bookingId, { paid: true, chargeId: charge.id }, { new: true })
    }
})
