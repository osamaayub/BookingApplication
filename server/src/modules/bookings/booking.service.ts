import { Booking, Hotel, Room, type BookingDocument, type UserDocument } from '../../models'
import { bookingTotal } from './booking.pricing'

export interface NewBooking {
    from: Date
    to: Date
    roomNumbers: number[]
    amount: number
    people?: { children?: number; adults?: number }
    room: string
    hotel: string
}

const DAY = 24 * 60 * 60 * 1000

export const findBooking = async (id: string): Promise<BookingDocument> => {
    const booking = await Booking.findById(id)
    if (!booking) throw new Error('Booking not found.')
    return booking
}

export const listBookings = (filter: { bookedBy?: string; room?: string; hotel?: string } = {}) => Booking.find(filter)

/** The ID of the hotel that a room belongs to. */
export const findHotelOfRoom = async (roomId: string) => {
    const room = await Room.findById(roomId)
    if (!room) throw new Error('Room not found.')
    return room.hotel
}

/** A filter for bookings that start or end between two dates. */
export const bookedBetween = (from: Date, to: Date) => ({
    $or: [
        { from: { $gte: from, $lte: to } },
        { to: { $gte: from, $lte: to } }
    ]
})

export const createBooking = async (user: UserDocument, details: NewBooking): Promise<BookingDocument> => {
    const hotel = await Hotel.findById(details.hotel)
    if (!hotel) throw new Error('Hotel ID is wrong.')
    const room = await Room.findById(details.room)
    // The hotel's manager gets access to the booking, so the room has to belong to that hotel.
    if (!room || !room.hotel.equals(hotel._id)) throw new Error('Room ID is wrong.')

    // The price comes from the room, never from the request.
    const amount = bookingTotal(room.price, details.roomNumbers.length)
    if (details.roomNumbers.length === 0) throw new Error('No room selected.')
    if (details.amount !== amount) throw new Error('The price has changed. Please book again.')

    if (await Booking.findOne({ from: details.from, to: details.to, room: details.room })) {
        throw new Error('Cannot book room(s) on same date.')
    }

    const people = { children: details.people?.children ?? 0, adults: details.people?.adults ?? 0 }
    const booking = await new Booking({
        from: details.from,
        to: details.to,
        days: Math.round(Math.abs(details.to.getTime() - details.from.getTime()) / DAY) + 1,
        roomNumbers: details.roomNumbers,
        paid: false, // only a payment marks a booking as paid
        amount,
        numOfPeople: people.children + people.adults,
        location: hotel.location,
        bookedBy: user._id,
        people,
        room: details.room,
        hotel: details.hotel
    }).save()
    room.bookings.push(booking._id)
    await room.save()
    return booking
}

export const cancelBooking = async (booking: BookingDocument): Promise<BookingDocument> => {
    await Room.updateOne({ _id: booking.room }, { $pull: { bookings: booking._id } })
    await Booking.deleteOne({ _id: booking._id })
    return booking
}
