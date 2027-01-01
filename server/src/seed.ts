import 'dotenv/config' // First, so .env is loaded before anything reads process.env.
import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Booking from './models/Booking'
import Hotel from './models/Hotel'
import Room, { type RoomDocument } from './models/Room'
import User, { type IUser, type UserDocument } from './models/User'
import { connectDB } from './utils/db'
import { ACCESS_TOKEN_EXP, createTokens, REFRESH_TOKEN_EXP } from './utils/tokens'

interface DemoHotel {
    name: string
    location: string
    description: string
    manager: Pick<IUser, 'name' | 'username'>
    rooms: { name: string; description: string; occupancy: number; price: number; count: number; others: string[] }[]
}

// A manager can only have one hotel, so each hotel has its own.
export const demoHotels: DemoHotel[] = [
    {
        name: 'Margalla View Hotel',
        location: 'Islamabad',
        description: 'A quiet hotel near the Margalla Hills with mountain views, free parking and a rooftop restaurant.',
        manager: { name: 'Ayesha Demo', username: 'demo_ayesha' },
        rooms: [
            { name: 'Standard Room', description: 'A comfortable room with a double bed and a work desk.', occupancy: 2, price: 8500, count: 4, others: ['Wi-Fi', 'AC', 'TV'] },
            { name: 'Family Suite', description: 'Two bedrooms, a lounge and a balcony facing the hills.', occupancy: 5, price: 18000, count: 2, others: ['Wi-Fi', 'AC', 'TV', 'Balcony', 'Breakfast'] }
        ]
    },
    {
        name: 'Old City Residency',
        location: 'Lahore',
        description: 'A restored townhouse a short walk from the old city, with a courtyard cafe and local breakfast.',
        manager: { name: 'Bilal Demo', username: 'demo_bilal' },
        rooms: [
            { name: 'Courtyard Room', description: 'A ground floor room that opens onto the courtyard.', occupancy: 2, price: 7000, count: 5, others: ['Wi-Fi', 'AC', 'Breakfast'] },
            { name: 'Deluxe Room', description: 'A large room with a king bed and a sitting area.', occupancy: 3, price: 11500, count: 3, others: ['Wi-Fi', 'AC', 'TV', 'Breakfast'] }
        ]
    },
    {
        name: 'Sea Breeze Hotel',
        location: 'Karachi',
        description: 'A modern hotel near the beach with an outdoor pool, a gym and an airport shuttle.',
        manager: { name: 'Sana Demo', username: 'demo_sana' },
        rooms: [
            { name: 'City Room', description: 'A bright room with twin beds on the city side.', occupancy: 2, price: 9500, count: 6, others: ['Wi-Fi', 'AC', 'TV', 'Pool'] },
            { name: 'Sea View Suite', description: 'A corner suite with a lounge and wide sea views.', occupancy: 4, price: 22000, count: 2, others: ['Wi-Fi', 'AC', 'TV', 'Pool', 'Sea view'] }
        ]
    },
    {
        name: 'Hunza Valley Lodge',
        location: 'Hunza',
        description: 'A wooden lodge above the valley with home-cooked meals, a garden and guided day walks.',
        manager: { name: 'Karim Demo', username: 'demo_karim' },
        rooms: [
            { name: 'Valley Room', description: 'A warm room with a window seat over the valley.', occupancy: 2, price: 10000, count: 4, others: ['Wi-Fi', 'Heater', 'Breakfast'] },
            { name: 'Mountain Cabin', description: 'A private cabin with a terrace, for small groups.', occupancy: 6, price: 24000, count: 1, others: ['Heater', 'Breakfast', 'Terrace'] }
        ]
    }
]

const demoGuest = { name: 'Guest Demo', username: 'demo_guest' }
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
            password: hash,
            ...createTokens(email),
            accessTokenExp: ACCESS_TOKEN_EXP,
            refreshTokenExp: REFRESH_TOKEN_EXP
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
                amount: room.price + 20, // Includes the tax that the checkout adds.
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

/** What to do about the most common connection errors. */
export const connectionHelp = (message: string): string => {
    if (/bad auth|authentication failed/i.test(message)) {
        return 'The username or password in MONGO_URL is wrong. Use the database user from Atlas > Database Users, not your Atlas login.'
    }
    if (/is not set/.test(message)) return 'Create server/.env with a line that starts with MONGO_URL='
    if (/scheme/i.test(message)) return 'MONGO_URL must start with mongodb+srv:// or mongodb://'
    if (/ENOTFOUND|querySrv/.test(message)) return 'The cluster address in MONGO_URL is wrong, or your network blocks it.'
    if (/whitelist|could not connect to any servers|timed out/i.test(message)) return 'Allow your IP address in Atlas > Network Access.'
    return ''
}

const run = async (): Promise<void> => {
    try {
        await connectDB()
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        console.error(`\nCould not connect: ${message}\n${connectionHelp(message)}`)
        process.exitCode = 1
        return
    }

    try {
        // Random, because this file is public and the accounts can manage hotels.
        const password = process.env.SEED_PASSWORD || randomBytes(9).toString('base64url')
        const added = await seed(password)
        console.log(`\nAdded ${added.hotels.length} hotels, ${added.users.length} users and ${added.bookings} bookings.`)
        added.hotels.forEach(hotel => console.log(`  ${hotel}`))
        if (added.users.length > 0) {
            console.log('\nLog in with any of these:')
            added.users.forEach(email => console.log(`  ${email}`))
            console.log(process.env.SEED_PASSWORD
                ? 'Password: the one in SEED_PASSWORD'
                : `Password: ${password}   (write it down, it is not shown again)`)
        }
    } catch (err) {
        console.error('\nCould not add the data:', err instanceof Error ? err.message : err)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
    }
}

if (require.main === module) void run()
