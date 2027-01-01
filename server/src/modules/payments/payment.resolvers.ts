import { GraphQLID, GraphQLNonNull } from 'graphql'
import { BookingType, field } from '../../graphql'
import { requireSelf } from '../../security'
import { payForBooking } from './payment.service'

interface PayArgs {
    tokenId: string
    bookingId: string
    bookedBy: string
}

export const paymentMutations = {
    payAmount: field<PayArgs>({
        type: BookingType,
        args: {
            tokenId: { type: new GraphQLNonNull(GraphQLID) },
            bookingId: { type: new GraphQLNonNull(GraphQLID) },
            bookedBy: { type: new GraphQLNonNull(GraphQLID) }
        },
        async resolve(parent, { tokenId, bookingId, bookedBy }, req) {
            const user = await requireSelf(req, bookedBy)
            if (!tokenId) throw new Error('Token ID is not given.')
            return payForBooking(user, bookingId, tokenId)
        }
    })
}
