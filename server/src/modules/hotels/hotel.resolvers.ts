import { GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLString } from 'graphql'
import { AvailableHotelType, field, GraphQLDate, HotelType, idArgs, type IdArgs } from '../../graphql'
import { requireHotelManager, requireSelf, requireUser } from '../../security'
import * as hotelService from './hotel.service'

export const hotelQueries = {
    /** Gets the hotel that belongs to a manager. The ID is the manager's. */
    getHotel: field<IdArgs>({
        type: HotelType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            if (!id) throw new Error('Manager ID is required.')
            return hotelService.findHotelOfManager(id)
        }
    }),

    getHotelByID: field<IdArgs>({
        type: HotelType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            await requireUser(req)
            if (!id) throw new Error('Hotel ID is required.')
            return hotelService.findHotel(id)
        }
    }),

    searchHotels: field<hotelService.HotelSearch>({
        type: new GraphQLList(AvailableHotelType),
        args: {
            location: { type: new GraphQLNonNull(GraphQLString) },
            from: { type: new GraphQLNonNull(GraphQLDate) },
            to: { type: new GraphQLNonNull(GraphQLDate) },
            occupancy: { type: new GraphQLNonNull(GraphQLInt) }
        },
        async resolve(parent, search, req) {
            await requireUser(req)
            if (!search.location || !search.occupancy) throw new Error('Data is not sufficient.')
            return hotelService.searchHotels(search)
        }
    }),

    getAllHotels: field({
        type: new GraphQLList(HotelType),
        async resolve(parent, args, req) {
            await requireUser(req)
            return hotelService.listHotels()
        }
    })
}

const hotelArgs = {
    name: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: new GraphQLNonNull(GraphQLString) },
    image: { type: GraphQLString },
    location: { type: new GraphQLNonNull(GraphQLString) },
    totalRooms: { type: new GraphQLNonNull(GraphQLInt) }
}

export const hotelMutations = {
    addHotel: field<hotelService.HotelDetails & { manager: string }>({
        type: HotelType,
        args: { manager: { type: new GraphQLNonNull(GraphQLID) }, ...hotelArgs },
        async resolve(parent, { manager, ...details }, req) {
            await requireSelf(req, manager)
            return hotelService.createHotel(manager, details)
        }
    }),

    updateHotel: field<hotelService.HotelDetails & IdArgs & { ratings?: number | null }>({
        type: HotelType,
        args: { ...idArgs, ...hotelArgs, ratings: { type: GraphQLInt } },
        async resolve(parent, { id, ratings, ...details }, req) {
            // Ratings are accepted but ignored, so managers cannot rate their own hotel.
            await requireHotelManager(req, id)
            return hotelService.updateHotel(id, details)
        }
    }),

    deleteHotel: field<IdArgs>({
        type: HotelType,
        args: idArgs,
        async resolve(parent, { id }, req) {
            return hotelService.deleteHotel(await requireHotelManager(req, id))
        }
    })
}
