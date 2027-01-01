import { GraphQLObjectType } from 'graphql'
import { addBooking, cancelBooking } from './mutations/bookingMutation'
import { addHotel, deleteHotel, updateHotel } from './mutations/hotelMutations'
import { payAmount } from './mutations/paymentMutation'
import { addRoom, deleteRoom, updateRoom } from './mutations/roomMutations'
import { blockUser, createUser, deleteAccount, generateToken, makeManager, updateProfile } from './mutations/userMutations'

export default new GraphQLObjectType({
    name: 'Mutation',
    fields: {
        createUser,
        generateToken,
        makeManager,
        updateProfile,
        deleteAccount,
        blockUser,
        addHotel,
        updateHotel,
        deleteHotel,
        addRoom,
        updateRoom,
        deleteRoom,
        addBooking,
        cancelBooking,
        payAmount
    }
})
