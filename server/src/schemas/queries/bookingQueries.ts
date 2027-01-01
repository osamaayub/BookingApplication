import { GraphQLID, GraphQLList, GraphQLNonNull } from 'graphql'
import Booking from '../../models/Booking'
import Room from '../../models/Room'
import { requireAdmin, requireBookingAccess, requireHotelManager, requireSelfOrAdmin, requireUser } from '../../utils/access'
import { field, type IdArgs } from '../field'
import { BookingType } from '../Type'

const idArg = { id: { type: new GraphQLNonNull(GraphQLID) } }

export const getBooking = field<IdArgs>({
    type: BookingType,
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireUser(req)
        const booking = await Booking.findById(id)
        if (!booking) throw new Error('Booking not found.')
        await requireBookingAccess(req, booking)
        return booking
    }
})

export const getAllBookings = field({
    type: new GraphQLList(BookingType),
    async resolve(parent, args, req) {
        await requireAdmin(req)
        return Booking.find({})
    }
})

export const getUserBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireSelfOrAdmin(req, id)
        return Booking.find({ bookedBy: id })
    }
})

export const getRoomBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireUser(req)
        const room = await Room.findById(id)
        if (!room) throw new Error('Room not found.')
        await requireHotelManager(req, room.hotel)
        return Booking.find({ room: id })
    }
})

export const getHotelBookings = field<IdArgs>({
    type: new GraphQLList(BookingType),
    args: idArg,
    async resolve(parent, { id }, req) {
        await requireHotelManager(req, id)
        return Booking.find({ hotel: id })
    }
})
