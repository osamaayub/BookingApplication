import { GraphQLID, GraphQLList, GraphQLNonNull } from 'graphql'
import Booking from '../../models/Booking'
import { field, type IdArgs } from '../field'
import { BookingType } from '../Type'

const idArg = { id: { type: new GraphQLNonNull(GraphQLID) } }

export const getBooking = field<IdArgs>({
    type: BookingType,
    args: idArg,
    resolve(parent, { id }) {
        if (!id) throw new Error('Booking ID is required.')
        return Booking.findById(id)
    }
})

export const getAllBookings = field({
    type: new GraphQLList(BookingType),
    resolve: () => Booking.find({})
})

export const getUserBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    resolve(parent, { id }) {
        if (!id) throw new Error('User ID is required.')
        return Booking.find({ bookedBy: id })
    }
})

export const getRoomBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    resolve(parent, { id }) {
        if (!id) throw new Error('Room ID is required.')
        return Booking.find({ room: id })
    }
})

export const getHotelBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    resolve(parent, { id }) {
        if (!id) throw new Error('Hotel ID is required.')
        return Booking.find({ hotel: id })
    }
})
