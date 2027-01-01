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
import User from '../models/User'
import GraphQLDate from './GraphQLDate'

export const UserType = new GraphQLObjectType({
    name: 'User',
    fields: () => ({
        id: { type: GraphQLID },
        username: { type: GraphQLString },
        name: { type: GraphQLString },
        email: { type: GraphQLString },
        password: { type: GraphQLString },
        dob: { type: GraphQLDate },
        accessToken: { type: GraphQLString },
        refreshToken: { type: GraphQLString },
        accessTokenExp: { type: GraphQLString },
        refreshTokenExp: { type: GraphQLString },
        isManager: { type: GraphQLBoolean },
        isAdmin: { type: GraphQLBoolean },
        isBlocked: { type: GraphQLBoolean },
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

export const RoomType: GraphQLObjectType<RoomDocument> = new GraphQLObjectType<RoomDocument>({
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
        bookings: { type: new GraphQLList(BookingType), resolve: parent => Booking.find({ room: parent._id }) }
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
