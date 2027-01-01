import type Stripe from 'stripe'
import { Booking, type BookingDocument, type UserDocument } from '../../models'
import { findBooking } from '../bookings'
import { CURRENCY, getStripe } from './stripe'

// Card errors are written for the customer; anything else is logged and kept private.
const paymentError = (err: unknown): Error => {
    const { type, code, message } = err as Partial<Stripe.StripeError>
    if (type === 'StripeCardError' && message) return new Error(message)
    console.error('Stripe error:', type, code, message)
    return new Error('Payment failed.')
}

const chargeCard = async (stripe: Stripe, user: UserDocument, booking: BookingDocument, tokenId: string): Promise<Stripe.Charge> => {
    // Same booking and card token means the same payment, so a repeated request cannot charge twice.
    const key = `booking-${booking._id}-${tokenId}`
    try {
        const customer = await stripe.customers.create({
            email: user.email,
            source: tokenId
        }, { idempotencyKey: `${key}-customer` })

        return await stripe.charges.create({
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
}

export const payForBooking = async (user: UserDocument, bookingId: string, tokenId: string) => {
    const stripe = getStripe()
    const booking = await findBooking(bookingId)
    if (String(booking.bookedBy) !== String(user._id)) throw new Error('This booking belongs to another user.')
    if (booking.paid) throw new Error('This booking is already paid.')

    const charge = await chargeCard(stripe, user, booking, tokenId)
    if (!charge.paid) throw new Error('Payment failed.')
    return Booking.findByIdAndUpdate(bookingId, { paid: true, chargeId: charge.id }, { new: true })
}
