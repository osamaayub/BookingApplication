import { GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull } from 'graphql'
import Booking from '../../models/Booking'
import Hotel, { type HotelDocument } from '../../models/Hotel'
import Room, { type RoomDocument } from '../../models/Room'
import { AvailableRoomType, type AvailableRoom } from '../CustomTypes'
import { field, type IdArgs } from '../field'
import GraphQLDate from '../GraphQLDate'
import { RoomType } from '../Type'

interface AvailableRoomsArgs {
    hotelId: string
    from: Date
    to: Date
    occupancy: number
}

const findHotelRooms = async (hotel: HotelDocument): Promise<RoomDocument[]> => {
    const rooms = await Promise.all(hotel.rooms.map(id => Room.findById(id)))
    return rooms.filter((room): room is RoomDocument => room !== null)
}

export const getRoom = field<IdArgs>({
    type: RoomType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    resolve(parent, { id }) {
        if (!id) throw new Error('Room ID is required.')
        return Room.findById(id)
    }
})

export const getAllRooms = field<IdArgs>({
    type: new GraphQLList(RoomType),
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    async resolve(parent, { id }) {
        const hotel = await Hotel.findById(id)
        if (!hotel) throw new Error('Hotel not found.')
        return findHotelRooms(hotel)
    }
})

export const getAvailableRooms = field<AvailableRoomsArgs>({
    type: new GraphQLList(AvailableRoomType),
    args: {
        hotelId: { type: new GraphQLNonNull(GraphQLID) },
        from: { type: new GraphQLNonNull(GraphQLDate) },
        to: { type: new GraphQLNonNull(GraphQLDate) },
        occupancy: { type: new GraphQLNonNull(GraphQLInt) }
    },
    async resolve(parent, { hotelId, from, to, occupancy }): Promise<AvailableRoom[]> {
        if (!hotelId || !occupancy) throw new Error('Data is not sufficient.')

        const hotel = await Hotel.findById(hotelId)
        if (!hotel) throw new Error('Hotel not found.')

        const bookings = await Booking.find({
            $or: [
                { from: { $gte: from, $lte: to } },
                { to: { $gte: from, $lte: to } }
            ],
            hotel: hotelId,
            numOfPeople: { $gte: occupancy }
        })
        const booked = new Set(bookings.flatMap(booking => booking.roomNumbers))

        const rooms = await findHotelRooms(hotel)
        return rooms.map(room => ({
            room,
            roomNumbers: room.roomNumbers.filter(n => !booked.has(n))
        }))
    }
})
