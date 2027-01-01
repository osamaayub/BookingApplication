import bcrypt from 'bcryptjs'
import { Booking, Hotel, Room, User, type IUser, type RoomDocument, type UserDocument } from '../models'
import { bookingTotal } from '../modules'
import { demoGuest, demoHotels } from './demoData'

const DAY = 24 * 60 * 60 * 1000

const emailOf = (username: string): string => `${username}@example.com`

/**
 * Adds the demo data that is missing and returns what it added. It never changes or
 * deletes anything, so it is safe to run again and next to real data.
 */
export const seed = async (password: string) => {
    const hash = await bcrypt.hash(password, 12)
    const added = { users: [] as string[], hotels: [] as string[], bookings: 0 }

    const findOrAddUser = async (person: Pick<IUser, 'name' | 'username'>, isManager: boolean): Promise<UserDocument> => {
        const email = emailOf(person.username)
        const existing = await User.findOne({ email })
        if (existing) return existing
        added.users.push(email)
        return new User({
            ...person,
            email,
            isManager,
            dob: new Date('1995-01-01'),
            password: hash
        }).save()
    }

    for (const { manager, rooms, ...details } of demoHotels) {
        const user = await findOrAddUser(manager, true)
        if (await Hotel.findOne({ manager: user._id })) continue

        const hotel = new Hotel({ ...details, manager: user._id, totalRooms: 0, rooms: [], roomsMap: {} })
        const docs: RoomDocument[] = rooms.map(({ count, ...room }) => {
            const first = hotel.totalRooms + 1
            hotel.totalRooms += count
            const roomNumbers = Array.from({ length: count }, (_, i) => first + i)
            roomNumbers.forEach(n => hotel.roomsMap.set(n.toString(), room.name))
            return new Room({ ...room, hotel: hotel._id, roomNumbers, images: [], bookings: [] })
        })
        docs.forEach(room => hotel.rooms.push(room._id))

        await Promise.all(docs.map(room => room.save()))
        await hotel.save()
        added.hotels.push(`${hotel.name}, ${hotel.location}`)

        // One unpaid booking, so the bookings page and the first dashboard are not empty.
        if (details.name === demoHotels[0].name) {
            const guest = await findOrAddUser(demoGuest, false)
            const [room] = docs
            const from = new Date(Date.now() + 14 * DAY)
            const booking = await new Booking({
                from,
                to: new Date(from.getTime() + 2 * DAY),
                days: 3,
                roomNumbers: [room.roomNumbers[0]],
                paid: false,
                amount: bookingTotal(room.price, 1),
                location: hotel.location,
                people: { children: 0, adults: 2 },
                numOfPeople: 2,
                bookedBy: guest._id,
                room: room._id,
                hotel: hotel._id
            }).save()
            room.bookings.push(booking._id)
            await room.save()
            added.bookings++
        }
    }
    return added
}
