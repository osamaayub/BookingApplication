import { GraphQLID, GraphQLInputObjectType, GraphQLInt, GraphQLList, GraphQLObjectType, GraphQLString } from 'graphql'
import { Booking, Hotel, type RoomDocument } from '../../models'
import { requireHotelManager, type AuthRequest } from '../../security'
import { BookingType } from './booking.type'
import { GraphQLDate } from './date.scalar'
import { HotelType } from './hotel.type'

const RoomImageType = new GraphQLObjectType({
    name: 'Image',
    fields: {
        url: { type: GraphQLString },
        uuid: { type: GraphQLID }
    }
})

export const RoomType: GraphQLObjectType<RoomDocument, AuthRequest> = new GraphQLObjectType<RoomDocument, AuthRequest>({
    name: 'Room',
    fields: () => ({
        id: { type: GraphQLID },
        images: { type: new GraphQLList(RoomImageType) },
        name: { type: GraphQLString },
        description: { type: GraphQLString },
        addedOn: { type: GraphQLDate },
        ratings: { type: GraphQLInt },
        others: { type: new GraphQLList(GraphQLString) },
        price: { type: GraphQLInt },
        roomNumbers: { type: new GraphQLList(GraphQLInt) },
        occupancy: { type: GraphQLInt },
        hotel: { type: HotelType, resolve: parent => Hotel.findById(parent.hotel) },
        bookings: {
            type: new GraphQLList(BookingType),
            async resolve(parent, args, req) {
                await requireHotelManager(req, parent.hotel)
                return Booking.find({ room: parent._id })
            }
        }
    })
})

/** An image as sent by the client. */
export const ImageType = new GraphQLInputObjectType({
    name: 'image',
    fields: {
        url: { type: GraphQLString },
        uuid: { type: GraphQLID }
    }
})
