import { GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import Booking from '../../models/Booking'
import Hotel from '../../models/Hotel'
import { AvailableHotelType, type AvailableHotel } from '../CustomTypes'
import { field, type IdArgs } from '../field'
import GraphQLDate from '../GraphQLDate'
import { HotelType } from '../Type'

interface SearchArgs {
    location: string
    from: Date
    to: Date
    occupancy: number
}

/** Gets the hotel that belongs to a manager. The ID is the manager's. */
export const getHotel = field<IdArgs>({
    type: HotelType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    resolve(parent, { id }) {
        if (!id) throw new Error('Manager ID is required.')
        return Hotel.findOne({ manager: id })
    }
})

export const getHotelByID = field<IdArgs>({
    type: HotelType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    resolve(parent, { id }) {
        if (!id) throw new Error('Hotel ID is required.')
        return Hotel.findById(id)
    }
})

export const getAllHotels = field({
    type: new GraphQLList(HotelType),
    resolve: () => Hotel.find({})
})

export const searchHotels = field<SearchArgs>({
    type: new GraphQLList(AvailableHotelType),
    args: {
        location: { type: new GraphQLNonNull(GraphQLString) },
        from: { type: new GraphQLNonNull(GraphQLDate) },
        to: { type: new GraphQLNonNull(GraphQLDate) },
        occupancy: { type: new GraphQLNonNull(GraphQLInt) }
    },
    async resolve(parent, { location, from, to, occupancy }): Promise<AvailableHotel[]> {
        if (!location || !occupancy) throw new Error('Data is not sufficient.')

        // Strength 2 ignores upper and lower case.
        const ignoreCase = { locale: 'en', strength: 2 }
        const hotels = await Hotel.find({ location }).collation(ignoreCase)
        const bookings = await Booking.find({
            $or: [
                { from: { $gte: from, $lte: to } },
                { to: { $gte: from, $lte: to } }
            ],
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
})
