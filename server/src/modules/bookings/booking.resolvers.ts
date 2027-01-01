import { GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull } from 'graphql'
import { BookingType, field, GraphQLDate, idArgs, PeopleType, type IdArgs } from '../../graphql'
import { requireAdmin, requireBookingAccess, requireHotelManager, requireSelf, requireSelfOrAdmin, requireUser } from '../../security'
import * as bookingService from './booking.service'

export const bookingQueries = {
    getBooking: field<IdArgs>({
        type: BookingType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            const booking = await bookingService.findBooking(id)
            await requireBookingAccess(req, booking)
            return booking
        }
    }),

    getAllBookings: field({
        type: new GraphQLList(BookingType),
        async resolve(parent, args, req) {
            await requireAdmin(req)
            return bookingService.listBookings()
        }
    }),

    getUserBookings: field<IdArgs>({
        type: new GraphQLList(BookingType),
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireSelfOrAdmin(req, id)
            return bookingService.listBookings({ bookedBy: id })
        }
    }),

    getRoomBookings: field<IdArgs>({
        type: new GraphQLList(BookingType),
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            await requireHotelManager(req, await bookingService.findHotelOfRoom(id))
            return bookingService.listBookings({ room: id })
        }
    }),

    getHotelBookings: field<IdArgs>({
        type: new GraphQLList(BookingType),
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireHotelManager(req, id)
            return bookingService.listBookings({ hotel: id })
        }
    })
}

interface AddBookingArgs extends bookingService.NewBooking {
    /** Accepted for older clients. Only a payment marks a booking as paid. */
    paid: boolean
    bookedBy: string
}

export const bookingMutations = {
    addBooking: field<AddBookingArgs>({
        type: BookingType,
        args: {
            from: { type: new GraphQLNonNull(GraphQLDate) },
            to: { type: new GraphQLNonNull(GraphQLDate) },
            roomNumbers: { type: new GraphQLNonNull(new GraphQLList(GraphQLInt)) },
            paid: { type: new GraphQLNonNull(GraphQLBoolean) },
            amount: { type: new GraphQLNonNull(GraphQLInt) },
            bookedBy: { type: new GraphQLNonNull(GraphQLID) },
            people: { type: PeopleType },
            room: { type: new GraphQLNonNull(GraphQLID) },
            hotel: { type: new GraphQLNonNull(GraphQLID) }
        },
        async resolve(parent, { bookedBy, ...details }, req) {
            const user = await requireSelf(req, bookedBy)
            return bookingService.createBooking(user, details)
        }
    }),

    cancelBooking: field<IdArgs>({
        type: BookingType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            const booking = await bookingService.findBooking(id)
            await requireBookingAccess(req, booking)
            return bookingService.cancelBooking(booking)
        }
    })
}
