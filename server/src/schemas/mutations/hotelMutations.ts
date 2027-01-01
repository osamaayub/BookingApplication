import { GraphQLID, GraphQLInt, GraphQLNonNull, GraphQLString } from 'graphql'
import Booking from '../../models/Booking'
import Hotel from '../../models/Hotel'
import Room from '../../models/Room'
import { requireHotelManager, requireSelf } from '../../utils/access'
import { field, type IdArgs } from '../field'
import { HotelType } from '../Type'

interface HotelArgs {
    image?: string | null
    name: string
    description: string
    totalRooms: number
    location: string
}

interface AddHotelArgs extends HotelArgs {
    manager: string
}

interface UpdateHotelArgs extends HotelArgs, IdArgs {
    ratings?: number | null
}

export const addHotel = field<AddHotelArgs>({
    type: HotelType,
    args: {
        image: { type: GraphQLString },
        name: { type: new GraphQLNonNull(GraphQLString) },
        description: { type: new GraphQLNonNull(GraphQLString) },
        totalRooms: { type: new GraphQLNonNull(GraphQLInt) },
        manager: { type: new GraphQLNonNull(GraphQLID) },
        location: { type: new GraphQLNonNull(GraphQLString) }
    },
    async resolve(parent, args, req) {
        await requireSelf(req, args.manager)
        if (await Hotel.findOne({ manager: args.manager })) throw new Error('Cannot add multiple hotels.')
        return new Hotel({ ...args, roomsMap: {}, rooms: [] }).save()
    }
})

export const updateHotel = field<UpdateHotelArgs>({
    type: HotelType,
    args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        name: { type: new GraphQLNonNull(GraphQLString) },
        description: { type: new GraphQLNonNull(GraphQLString) },
        image: { type: GraphQLString },
        location: { type: new GraphQLNonNull(GraphQLString) },
        ratings: { type: GraphQLInt },
        totalRooms: { type: new GraphQLNonNull(GraphQLInt) }
    },
    async resolve(parent, { id, ratings, ...changes }, req) {
        // Ratings are accepted but ignored, so managers cannot rate their own hotel.
        await requireHotelManager(req, id)
        return Hotel.findByIdAndUpdate(id, changes, { new: true })
    }
})

export const deleteHotel = field<IdArgs>({
    type: HotelType,
    args: { id: { type: new GraphQLNonNull(GraphQLID) } },
    async resolve(parent, { id }, req) {
        const hotel = await requireHotelManager(req, id)
        await Booking.deleteMany({ room: { $in: hotel.rooms } })
        await Room.deleteMany({ _id: { $in: hotel.rooms } })
        await Hotel.deleteOne({ _id: hotel._id })
        return hotel
    }
})
