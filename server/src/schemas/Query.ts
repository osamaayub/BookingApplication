import { GraphQLObjectType } from 'graphql'
import { getAllBookings, getBooking, getHotelBookings, getRoomBookings, getUserBookings } from './queries/bookingQueries'
import { getAllHotels, getHotel, getHotelByID, searchHotels } from './queries/hotelQueries'
import { getAllRooms, getAvailableRooms, getRoom } from './queries/roomQueries'
import { getAllUsers, getUser, login } from './queries/userQueries'

export default new GraphQLObjectType({
    name: 'Query',
    fields: {
        login,
        getUser,
        getAllUsers,
        getHotel,
        getHotelByID,
        searchHotels,
        getAllHotels,
        getRoom,
        getAvailableRooms,
        getAllRooms,
        getBooking,
        getAllBookings,
        getUserBookings,
        getHotelBookings,
        getRoomBookings
    }
})
