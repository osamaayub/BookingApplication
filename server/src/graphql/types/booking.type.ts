import { GraphQLBoolean, GraphQLID, GraphQLInputObjectType, GraphQLInt, GraphQLList, GraphQLObjectType, GraphQLString } from 'graphql'
import { Hotel, Room, User, type BookingDocument } from '../../models'
import { GraphQLDate } from './date.scalar'
import { HotelType } from './hotel.type'
import { RoomType } from './room.type'
import { UserType } from './user.type'

const BookingPeopleType = new GraphQLObjectType({
    name: 'People',
    fields: {
        children: { type: GraphQLInt },
        adults: { type: GraphQLInt }
    }
})

export const BookingType: GraphQLObjectType<BookingDocument> = new GraphQLObjectType<BookingDocument>({
    name: 'Booking',
    fields: () => ({
        id: { type: GraphQLID },
        from: { type: GraphQLDate },
        to: { type: GraphQLDate },
        days: { type: GraphQLInt },
        bookedOn: { type: GraphQLDate },
        people: { type: BookingPeopleType },
        roomNumbers: { type: new GraphQLList(GraphQLInt) },
        amount: { type: GraphQLInt },
        paid: { type: GraphQLBoolean },
        numOfPeople: { type: GraphQLInt },
        location: { type: GraphQLString },
        bookedBy: { type: UserType, resolve: parent => User.findById(parent.bookedBy) },
        room: { type: RoomType, resolve: parent => Room.findById(parent.room) },
        hotel: { type: HotelType, resolve: parent => Hotel.findById(parent.hotel) }
    })
})

/** The guests as sent by the client. */
export const PeopleType = new GraphQLInputObjectType({
    name: 'people',
    fields: {
        children: { type: GraphQLInt },
        adults: { type: GraphQLInt }
    }
})
