import {
    GraphQLBoolean,
    GraphQLID,
    GraphQLInputObjectType,
    GraphQLInt,
    GraphQLList,
    GraphQLObjectType,
    GraphQLString
} from 'graphql'
import { GraphQLJSONObject } from 'graphql-type-json'
import Booking, { type BookingDocument } from '../models/Booking'
import Hotel, { type HotelDocument } from '../models/Hotel'
import Room, { type RoomDocument } from '../models/Room'
import User, { type UserDocument } from '../models/User'
import type { AuthRequest } from '../middlewares/isAuth'
import { requireHotelManager } from '../utils/access'
import type { withTokens } from '../utils/session'
import GraphQLDate from './GraphQLDate'

type Session = ReturnType<typeof withTokens>
type UserSource = UserDocument | Session

// Only the answer to signing in has tokens. A user read from the database never does.
const isSession = (user: UserSource): user is Session => 'accessToken' in user

// Hotels and bookings show a few details of their users. The rest is only for the user.
const onlyForSelf = <Key extends keyof UserSource>(key: Key) => (user: UserSource, args: unknown, req?: AuthRequest) =>
    (isSession(user) || String(user._id) === req?.userId ? user[key] : null)

export const UserType = new GraphQLObjectType<UserSource, AuthRequest>({
    name: 'User',
    fields: () => ({
        id: { type: GraphQLID },
        username: { type: GraphQLString },
        name: { type: GraphQLString },
        email: { type: GraphQLString },
        dob: { type: GraphQLDate, resolve: onlyForSelf('dob') },
        accessToken: { type: GraphQLString },
        refreshToken: { type: GraphQLString },
        accessTokenExp: { type: GraphQLString },
        refreshTokenExp: { type: GraphQLString },
        isManager: { type: GraphQLBoolean },
        isAdmin: { type: GraphQLBoolean },
        isBlocked: { type: GraphQLBoolean, resolve: onlyForSelf('isBlocked') },
        joined: { type: GraphQLDate }
    })
})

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

export const PeopleType = new GraphQLInputObjectType({
    name: 'people',
    fields: {
        children: { type: GraphQLInt },
        adults: { type: GraphQLInt }
    }
})

export const ImageType = new GraphQLInputObjectType({
    name: 'image',
    fields: {
        url: { type: GraphQLString },
        uuid: { type: GraphQLID }
    }
})
