import { GraphQLInt, GraphQLList, GraphQLObjectType } from 'graphql'
import type { HotelDocument, RoomDocument } from '../../models'
import { HotelType } from './hotel.type'
import { RoomType } from './room.type'

export interface AvailableHotel {
    hotel: HotelDocument
    rooms: number
}

export interface AvailableRoom {
    room: RoomDocument
    roomNumbers: number[]
}

export const AvailableHotelType = new GraphQLObjectType<AvailableHotel>({
    name: 'AvailableHotel',
    fields: {
        hotel: { type: HotelType },
        rooms: { type: GraphQLInt }
    }
})

export const AvailableRoomType = new GraphQLObjectType<AvailableRoom>({
    name: 'AvailableRoom',
    fields: {
        room: { type: RoomType },
        roomNumbers: { type: new GraphQLList(GraphQLInt) }
    }
})
