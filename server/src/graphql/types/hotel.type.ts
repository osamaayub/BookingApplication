import { GraphQLID, GraphQLInt, GraphQLList, GraphQLObjectType, GraphQLString } from 'graphql'
import { GraphQLJSONObject } from 'graphql-type-json'
import { Room, User, type HotelDocument } from '../../models'
import { GraphQLDate } from './date.scalar'
import { RoomType } from './room.type'
import { UserType } from './user.type'

export const HotelType: GraphQLObjectType<HotelDocument> = new GraphQLObjectType<HotelDocument>({
    name: 'Hotel',
    fields: () => ({
        id: { type: GraphQLID },
        image: { type: GraphQLString },
        name: { type: GraphQLString },
        description: { type: GraphQLString },
        totalRooms: { type: GraphQLInt },
        roomsMap: { type: GraphQLJSONObject },
        addedOn: { type: GraphQLDate },
        location: { type: GraphQLString },
        ratings: { type: GraphQLInt },
        manager: { type: UserType, resolve: parent => User.findById(parent.manager) },
        rooms: { type: new GraphQLList(RoomType), resolve: parent => Room.find({ hotel: parent._id }) }
    })
})
