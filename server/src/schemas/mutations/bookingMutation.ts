import { GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull } from 'graphql'
import Booking from '../../models/Booking'
import Hotel from '../../models/Hotel'
import Room from '../../models/Room'
import { requireBookingAccess, requireSelf, requireUser } from '../../utils/access'
import { bookingTotal } from '../../utils/payment'
import { field, type IdArgs } from '../field'
import GraphQLDate from '../GraphQLDate'
import { BookingType, PeopleType } from '../Type'

interface AddBookingArgs {
    from: Date
    to: Date
    roomNumbers: number[]
    paid: boolean
    amount: number
    bookedBy: string
    people?: { children?: number; adults?: number }
    room: string
    hotel: string
}

const DAY = 24 * 60 * 60 * 1000

export const addBooking = field<AddBookingArgs>({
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
    async resolve(parent, args, req) {
        const user = await requireSelf(req, args.bookedBy)
        const hotel = await Hotel.findById(args.hotel)
        if (!hotel) throw new Error('Hotel ID is wrong.')
        const room = await Room.findById(args.room)
        // The hotel's manager gets access to the booking, so the room has to belong to that hotel.
        if (!room || !room.hotel.equals(hotel._id)) throw new Error('Room ID is wrong.')

        // The price comes from the room, never from the request.
        const amount = bookingTotal(room.price, args.roomNumbers.length)
        if (args.roomNumbers.length === 0) throw new Error('No room selected.')
        if (args.amount !== amount) throw new Error('The price has changed. Please book again.')

        if (await Booking.findOne({ from: args.from, to: args.to, room: args.room })) {
            throw new Error('Cannot book room(s) on same date.')
        }

        const people = { children: args.people?.children ?? 0, adults: args.people?.adults ?? 0 }
        const booking = await new Booking({
            from: args.from,
            to: args.to,
            days: Math.round(Math.abs(args.to.getTime() - args.from.getTime()) / DAY) + 1,
            roomNumbers: args.roomNumbers,
            paid: false, // only payAmount marks a booking as paid
            amount,
            numOfPeople: people.children + people.adults,
            location: hotel.location,
            bookedBy: user._id,
            people,
            room: args.room,
            hotel: args.hotel
        }).save()
        room.bookings.push(booking._id)
        await room.save()
        return booking
    }
})

export const cancelBooking = field<IdArgs>({
    type: BookingType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    async resolve(parent, { id }, req) {
        await requireUser(req)
        const booking = await Booking.findById(id)
        if (!booking) throw new Error('Booking not found.')
        await requireBookingAccess(req, booking)
        await Room.updateOne({ _id: booking.room }, { $pull: { bookings: booking._id } })
        await Booking.deleteOne({ _id: booking._id })
        return booking
    }
})
