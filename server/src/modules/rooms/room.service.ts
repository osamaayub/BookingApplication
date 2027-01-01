import type { AvailableRoom } from '../../graphql'
import { Booking, Hotel, Room, type HotelDocument, type IRoomImage, type RoomDocument } from '../../models'
import { bookedBetween } from '../bookings'

export interface RoomDetails {
    images?: IRoomImage[]
    name: string
    description: string
    occupancy: number
    others?: string[]
    price: number
    roomNumbers: number[]
}

export interface RoomSearch {
    hotelId: string
    from: Date
    to: Date
    occupancy: number
}

export const getRoom = (id: string) => Room.findById(id)

/** Like getRoom, but throws when the room does not exist. */
export const findRoom = async (id: string): Promise<RoomDocument> => {
    const room = await getRoom(id)
    if (!room) throw new Error('Room not found.')
    return room
}

const findHotel = async (id: string): Promise<HotelDocument> => {
    const hotel = await Hotel.findById(id)
    if (!hotel) throw new Error('Hotel not found.')
    return hotel
}

const listRooms = async (hotel: HotelDocument): Promise<RoomDocument[]> => {
    const rooms = await Promise.all(hotel.rooms.map(id => Room.findById(id)))
    return rooms.filter((room): room is RoomDocument => room !== null)
}

export const listHotelRooms = async (hotelId: string): Promise<RoomDocument[]> => listRooms(await findHotel(hotelId))

export const findAvailableRooms = async ({ hotelId, from, to, occupancy }: RoomSearch): Promise<AvailableRoom[]> => {
    const hotel = await findHotel(hotelId)
    const bookings = await Booking.find({
        ...bookedBetween(from, to),
        hotel: hotelId,
        numOfPeople: { $gte: occupancy }
    })
    const booked = new Set(bookings.flatMap(booking => booking.roomNumbers))

    const rooms = await listRooms(hotel)
    return rooms.map(room => ({
        room,
        roomNumbers: room.roomNumbers.filter(n => !booked.has(n))
    }))
}

// A hotel's roomsMap says which room type uses each room number. These keep it up to date.
const claimNumbers = (hotel: HotelDocument, room: RoomDocument, numbers: number[]): void =>
    numbers.forEach(n => hotel.roomsMap.set(n.toString(), room.name))

const releaseNumbers = (hotel: HotelDocument, numbers: number[]): void =>
    numbers.forEach(n => hotel.roomsMap.delete(n.toString()))

export const createRoom = async (hotel: HotelDocument, details: RoomDetails): Promise<RoomDocument> => {
    if (await Room.findOne({ name: details.name, hotel: hotel._id })) {
        throw new Error('Cannot add multiple rooms with same name.')
    }
    if (details.roomNumbers.some(n => hotel.roomsMap.get(n.toString()))) {
        throw new Error('Some room numbers are already assigned. Please try different room numbers.')
    }

    const room = await new Room({ ...details, hotel: hotel._id, bookings: [] }).save()
    hotel.rooms.push(room._id)
    claimNumbers(hotel, room, room.roomNumbers)
    await hotel.save()
    return room
}

export const updateRoom = async (hotel: HotelDocument, before: RoomDocument, details: RoomDetails): Promise<RoomDocument> => {
    const room = await Room.findByIdAndUpdate(before._id, details, { new: true })
    if (!room) throw new Error('Room not found.')

    releaseNumbers(hotel, before.roomNumbers.filter(n => !room.roomNumbers.includes(n)))
    claimNumbers(hotel, room, room.roomNumbers.filter(n => !hotel.roomsMap.get(n.toString())))
    await hotel.save()
    return room
}

/** Deletes the room with its bookings. */
export const deleteRoom = async (hotel: HotelDocument, room: RoomDocument): Promise<RoomDocument> => {
    releaseNumbers(hotel, room.roomNumbers)
    hotel.rooms.pull(room._id)
    await hotel.save()
    await Booking.deleteMany({ room: room._id })
    await Room.deleteOne({ _id: room._id })
    return room
}
