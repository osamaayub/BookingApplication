import { GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import { AvailableRoomType, field, GraphQLDate, idArgs, ImageType, RoomType, type IdArgs } from '../../graphql'
import { requireHotelManager, requireUser } from '../../security'
import * as roomService from './room.service'

export const roomQueries = {
    getRoom: field<IdArgs>({
        type: RoomType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            if (!id) throw new Error('Room ID is required.')
            return roomService.getRoom(id)
        }
    }),

    getAvailableRooms: field<roomService.RoomSearch>({
        type: new GraphQLList(AvailableRoomType),
        args: {
            hotelId: { type: new GraphQLNonNull(GraphQLID) },
            from: { type: new GraphQLNonNull(GraphQLDate) },
            to: { type: new GraphQLNonNull(GraphQLDate) },
            occupancy: { type: new GraphQLNonNull(GraphQLInt) }
        },
        async resolve(parent, search, req) {
            await requireUser(req)
            if (!search.hotelId || !search.occupancy) throw new Error('Data is not sufficient.')
            return roomService.findAvailableRooms(search)
        }
    }),

    /** Gets the rooms of a hotel. The ID is the hotel's. */
    getAllRooms: field<IdArgs>({
        type: new GraphQLList(RoomType),
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            return roomService.listHotelRooms(id)
        }
    })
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

export const roomMutations = {
    addRoom: field<roomService.RoomDetails & { hotel: string }>({
        type: RoomType,
        args: { hotel: { type: new GraphQLNonNull(GraphQLID) }, ...roomArgs },
        async resolve(parent, { hotel: hotelId, ...details }, req) {
            const hotel = await requireHotelManager(req, hotelId)
            return roomService.createRoom(hotel, details)
        }
    }),

    updateRoom: field<roomService.RoomDetails & IdArgs>({
        type: RoomType,
        args: { ...idArgs, ...roomArgs },
        async resolve(parent, { id, ...details }, req) {
            await requireUser(req)
            const room = await roomService.findRoom(id)
            const hotel = await requireHotelManager(req, room.hotel)
            return roomService.updateRoom(hotel, room, details)
        }
    }),

    deleteRoom: field<IdArgs>({
        type: RoomType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            const room = await roomService.findRoom(id)
            const hotel = await requireHotelManager(req, room.hotel)
            return roomService.deleteRoom(hotel, room)
        }
    })
}
