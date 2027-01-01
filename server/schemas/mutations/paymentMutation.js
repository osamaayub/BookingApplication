const graphql = require('graphql')
const { BookingType } = require("../Type.js")
const User = require("../../models/User.js")
const Booking = require("../../models/Booking.js")
const { CURRENCY, getStripe } = require('../../utils/payment.js')

const {
    GraphQLID,
    GraphQLNonNull,
} = graphql

// Card errors are written for the customer; anything else is logged and kept private.
const paymentError = (e) => {
    if (e.type === 'StripeCardError') return new Error(e.message)
    console.error('Stripe error:', e.type, e.code, e.message)
    return new Error("Payment failed.")
}

const payAmount = { // For payment
    type: BookingType,
    args: {
        tokenId: { type: new GraphQLNonNull(GraphQLID) },
        bookingId: { type: new GraphQLNonNull(GraphQLID) },
        bookedBy: { type: new GraphQLNonNull(GraphQLID) },
    },
    async resolve(parent, args) {
        if (!args.tokenId) throw new Error("Token ID is not given.");
        const stripe = getStripe()
        const booking = await Booking.findById(args.bookingId)
        const user = await User.findById(args.bookedBy)

        if (!user || !booking) throw new Error("No booking or user found.");
        if (String(booking.bookedBy) !== String(user._id)) throw new Error("This booking belongs to another user.")
        if (booking.paid) throw new Error("This booking is already paid.")

        // Same booking and card token means the same payment, so a repeated request cannot charge twice.
        const key = `booking-${booking._id}-${args.tokenId}`

        let charge
        try {
            const customer = await stripe.customers.create({
                email: user.email,
                source: args.tokenId
            }, { idempotencyKey: `${key}-customer` })

            charge = await stripe.charges.create({
                amount: Math.round(booking.amount * 100),
                currency: CURRENCY,
                customer: customer.id,
                receipt_email: user.email,
                description: `Booking ${booking._id}`,
                metadata: { bookingId: String(booking._id) },
            }, { idempotencyKey: `${key}-charge` })
        }
        catch (e) {
            throw paymentError(e)
        }

        if (!charge.paid) throw new Error("Payment failed.")

        return Booking.findByIdAndUpdate(args.bookingId, { paid: true, chargeId: charge.id }, { new: true })
    }
}

module.exports = {
    payAmount
}
