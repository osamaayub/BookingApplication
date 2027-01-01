import mongoose from 'mongoose'
import { Booking, Hotel, Room, type BookingDocument, type RoomDocument, type UserDocument } from '../../models'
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

/**
 * A filter for bookings that share at least one day with a stay. It compares whole days (UTC)
 * and counts both the first and the last day, like the number of days on a booking.
 */
export const bookedBetween = (from: Date, to: Date) => ({
    from: { $lte: new Date(new Date(to).setUTCHours(23, 59, 59, 999)) },
    to: { $gte: new Date(new Date(from).setUTCHours(0, 0, 0, 0)) }
})

const checkStay = (room: RoomDocument, { from, to, roomNumbers }: NewBooking): void => {
    if (to < from) throw new Error('Check-out cannot be before check-in.')
    if (roomNumbers.length === 0) throw new Error('No room selected.')
    if (new Set(roomNumbers).size !== roomNumbers.length || roomNumbers.some(n => !room.roomNumbers.includes(n))) {
        throw new Error('These room numbers do not belong to this room.')
    }
}

const TAKEN = 'This room was just booked for these dates. Please choose another room or other dates.'

/**
 * Saves the booking and adds it to its room. When someone else booked the same room since it was
 * read, its version has changed, so the booking is taken back. Two guests can never both succeed.
 */
const saveBooking = async (room: RoomDocument, booking: BookingDocument): Promise<void> => {
    await booking.save()
    try {
        room.bookings.push(booking._id)
        room.increment()
        await room.save()
    } catch (err) {
        await Booking.deleteOne({ _id: booking._id })
        throw err instanceof mongoose.Error.VersionError ? new Error(TAKEN) : err
    }
}

export const createBooking = async (user: UserDocument, details: NewBooking): Promise<BookingDocument> => {
    const hotel = await Hotel.findById(details.hotel)
    if (!hotel) throw new Error('Hotel ID is wrong.')
    const room = await Room.findById(details.room)
    // The hotel's manager gets access to the booking, so the room has to belong to that hotel.
    if (!room || !room.hotel.equals(hotel._id)) throw new Error('Room ID is wrong.')

    checkStay(room, details)

    // The price comes from the room, never from the request.
    const amount = bookingTotal(room.price, details.roomNumbers.length)
    if (details.amount !== amount) throw new Error('The price has changed. Please book again.')

    // A room number is unique within its hotel.
    const taken = await Booking.findOne({
        ...bookedBetween(details.from, details.to),
        hotel: details.hotel,
        roomNumbers: { $in: details.roomNumbers }
    })
    if (taken) throw new Error(TAKEN)

    const people = { children: details.people?.children ?? 0, adults: details.people?.adults ?? 0 }
    const booking = new Booking({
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
    })
    await saveBooking(room, booking)
    return booking
}

export const cancelBooking = async (booking: BookingDocument): Promise<BookingDocument> => {
    await Room.updateOne({ _id: booking.room }, { $pull: { bookings: booking._id } })
    await Booking.deleteOne({ _id: booking._id })
    return booking
}
