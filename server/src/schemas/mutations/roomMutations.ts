import { GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import Booking from '../../models/Booking'
import Hotel from '../../models/Hotel'
import Room, { type IRoomImage } from '../../models/Room'
import { field, type IdArgs } from '../field'
import { ImageType, RoomType } from '../Type'

interface RoomArgs {
    images?: IRoomImage[]
    name: string
    description: string
    occupancy: number
    others?: string[]
    price: number
    roomNumbers: number[]
}

interface AddRoomArgs extends RoomArgs {
    hotel: string
}

const roomArgs = {
    images: { type: new GraphQLList(ImageType) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: new GraphQLNonNull(GraphQLString) },
    occupancy: { type: new GraphQLNonNull(GraphQLInt) },
    others: { type: new GraphQLList(GraphQLString) },
    price: { type: new GraphQLNonNull(GraphQLInt) },
    roomNumbers: { type: new GraphQLNonNull(new GraphQLList(GraphQLInt)) }
}

export const addRoom = field<AddRoomArgs>({
    type: RoomType,
    args: { hotel: { type: new GraphQLNonNull(GraphQLID) }, ...roomArgs },
    async resolve(parent, args) {
        const hotel = await Hotel.findById(args.hotel)
        if (!hotel) throw new Error('Hotel ID is wrong.')
        if (await Room.findOne({ name: args.name, hotel: args.hotel })) {
            throw new Error('Cannot add multiple rooms with same name.')
        }
        if (args.roomNumbers.some(n => hotel.roomsMap.get(n.toString()))) {
            throw new Error('Some room numbers are already assigned. Please try different room numbers.')
        }

        const room = await new Room({ ...args, bookings: [] }).save()
        hotel.rooms.push(room._id)
        room.roomNumbers.forEach(n => hotel.roomsMap.set(n.toString(), room.name))
        await hotel.save()
        return room
    }
})

export const updateRoom = field<RoomArgs & IdArgs>({
    type: RoomType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) }, ...roomArgs },
    async resolve(parent, { id, ...changes }) {
        if (!id) throw new Error('ID is not given.')
        const before = await Room.findById(id)
        if (!before) throw new Error('Room not found.')
        const room = await Room.findByIdAndUpdate(id, changes, { new: true })
        const hotel = await Hotel.findById(before.hotel)
        if (!room || !hotel) throw new Error('Room not found.')

        // Release the numbers this room no longer uses, then claim the current ones.
        before.roomNumbers
            .filter(n => !room.roomNumbers.includes(n))
            .forEach(n => hotel.roomsMap.delete(n.toString()))
        room.roomNumbers
            .filter(n => !hotel.roomsMap.get(n.toString()))
            .forEach(n => hotel.roomsMap.set(n.toString(), room.name))
        await hotel.save()
        return room
    }
})

export const deleteRoom = field<IdArgs>({
    type: RoomType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    async resolve(parent, { id }) {
        const room = await Room.findById(id)
        if (!room) throw new Error('Room not found.')

        const hotel = await Hotel.findById(room.hotel)
        if (hotel) {
            room.roomNumbers.forEach(n => hotel.roomsMap.delete(n.toString()))
            hotel.rooms.pull(room._id)
            await hotel.save()
        }
        await Booking.deleteMany({ room: room._id })
        await Room.deleteOne({ _id: room._id })
        return room
    }
})
