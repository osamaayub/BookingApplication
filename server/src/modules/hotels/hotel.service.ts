import type { AvailableHotel } from '../../graphql'
import { Booking, Hotel, Room, type HotelDocument } from '../../models'
import { bookedBetween } from '../bookings'

export interface HotelDetails {
    image?: string | null
    name: string
    description: string
    totalRooms: number
    location: string
}

export interface HotelSearch {
    location: string
    from: Date
    to: Date
    occupancy: number
}

export const findHotel = (id: string) => Hotel.findById(id)

export const findHotelOfManager = (managerId: string) => Hotel.findOne({ manager: managerId })

export const listHotels = () => Hotel.find({})

export const searchHotels = async ({ location, from, to, occupancy }: HotelSearch): Promise<AvailableHotel[]> => {
    // Strength 2 ignores upper and lower case.
    const ignoreCase = { locale: 'en', strength: 2 }
    const hotels = await Hotel.find({ location }).collation(ignoreCase)
    const bookings = await Booking.find({
        ...bookedBetween(from, to),
        location,
        numOfPeople: { $gte: occupancy }
    }).collation(ignoreCase)

    const booked = new Map<string, Set<number>>()
    for (const booking of bookings) {
        const key = booking.hotel.toString()
        const numbers = booked.get(key) ?? new Set<number>()
        booking.roomNumbers.forEach(n => numbers.add(n))
        booked.set(key, numbers)
    }

    return hotels.map(hotel => ({
        hotel,
        rooms: hotel.totalRooms - (booked.get(hotel._id.toString())?.size ?? 0)
    }))
}

export const createHotel = async (managerId: string, details: HotelDetails): Promise<HotelDocument> => {
    if (await findHotelOfManager(managerId)) throw new Error('Cannot add multiple hotels.')
    return new Hotel({ ...details, manager: managerId, roomsMap: {}, rooms: [] }).save()
}

export const updateHotel = (id: string, details: HotelDetails) => Hotel.findByIdAndUpdate(id, details, { new: true })

/** Deletes the hotel with its rooms and their bookings. */
export const deleteHotel = async (hotel: HotelDocument): Promise<HotelDocument> => {
    await Booking.deleteMany({ room: { $in: hotel.rooms } })
    await Room.deleteMany({ _id: { $in: hotel.rooms } })
    await Hotel.deleteOne({ _id: hotel._id })
    return hotel
}
