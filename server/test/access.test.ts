// Calls every query and mutation as each kind of user. The database is replaced by stand-ins.
import assert from 'node:assert'
import test, { beforeEach } from 'node:test'
import jwt from 'jsonwebtoken'
import { graphql, type ExecutionResult } from 'graphql'
import { Booking, Hotel, Room, User } from '../src/models'
import { schema } from '../src/schema'
import { createTokens, readAccessToken, readRefreshToken } from '../src/security'
import { stub } from './stub'

const guest = new User({ name: 'Guest', email: 'guest@example.com' })
const stranger = new User({ name: 'Stranger', email: 'stranger@example.com' })
const manager = new User({ name: 'Manager', email: 'manager@example.com', isManager: true, password: 'hash', dob: new Date() })
const rival = new User({ name: 'Rival', email: 'rival@example.com', isManager: true })
const admin = new User({ name: 'Admin', email: 'admin@example.com', isAdmin: true })
const users = [guest, stranger, manager, rival, admin]

let hotel = new Hotel()
let room = new Room()
let booking = new Booking()

beforeEach(() => {
    process.env.JWT_SECRET = 'x'.repeat(32)
    users.forEach(user => { user.isBlocked = false })
    hotel = new Hotel({ name: 'H', manager: manager._id, totalRooms: 5, roomsMap: {} })
    room = new Room({ name: 'R', price: 100, hotel: hotel._id, roomNumbers: [1] })
    hotel.rooms.push(room._id)
    booking = new Booking({ bookedBy: guest._id, hotel: hotel._id, room: room._id, amount: 120 })

    for (const model of [User, Hotel, Room, Booking]) {
        stub(model.prototype, 'save', async function (this: unknown) { return this })
        for (const name of ['deleteOne', 'deleteMany', 'updateOne']) stub(model, name, async () => ({}))
    }
    const findUser = async (id: unknown) => users.find(user => String(user._id) === String(id)) ?? null
    stub(User, 'findById', findUser)
    stub(User, 'findByIdAndUpdate', findUser)
    stub(User, 'findByIdAndRemove', findUser)
    stub(User, 'findOne', async () => null)
    stub(User, 'find', async () => users)
    stub(Hotel, 'findById', async () => hotel)
    stub(Hotel, 'findByIdAndUpdate', async () => hotel)
    stub(Hotel, 'findOne', async (filter: { manager: unknown }) => (String(filter.manager) === String(hotel.manager) ? hotel : null))
    stub(Hotel, 'find', () => Object.assign(Promise.resolve([hotel]), { collation: async () => [hotel] }))
    stub(Room, 'findById', async () => room)
    stub(Room, 'findByIdAndUpdate', async () => room)
    stub(Room, 'findOne', async () => null)
    stub(Room, 'find', async () => [room])
    stub(Booking, 'findById', async () => booking)
    stub(Booking, 'findOne', async () => null)
    stub(Booking, 'find', async () => [booking])
})

const message = (res: ExecutionResult) => res.errors?.[0].message
const run = (source: string, user?: typeof guest) => graphql(schema, source, null, { userId: user && String(user._id) })

const roomDetails = 'name: "N", description: "D", occupancy: 2, price: 100'
const search = 'from: "2027-02-01T00:00:00.000Z", to: "2027-02-02T00:00:00.000Z", occupancy: 1'
const hotelDetails = 'name: "N", description: "D", totalRooms: 5, location: "L"'

/** Each operation that needs a login, with who may and who may not use it. */
const operations: Record<string, { call: () => string; allowed: (typeof guest)[]; refused: (typeof guest)[] }> = {
    getHotel: { call: () => `{ getHotel(id: "${manager._id}") { id } }`, allowed: users, refused: [] },
    getHotelByID: { call: () => `{ getHotelByID(id: "${hotel._id}") { id } }`, allowed: users, refused: [] },
    searchHotels: { call: () => `{ searchHotels(location: "L", ${search}) { rooms } }`, allowed: users, refused: [] },
    getAllHotels: { call: () => '{ getAllHotels { id } }', allowed: users, refused: [] },
    getRoom: { call: () => `{ getRoom(id: "${room._id}") { id } }`, allowed: users, refused: [] },
    getAvailableRooms: { call: () => `{ getAvailableRooms(hotelId: "${hotel._id}", ${search}) { roomNumbers } }`, allowed: users, refused: [] },
    getAllRooms: { call: () => `{ getAllRooms(id: "${hotel._id}") { id } }`, allowed: users, refused: [] },
    getUser: { call: () => `{ getUser(id: "${guest._id}") { id } }`, allowed: [guest, admin], refused: [stranger, manager] },
    getAllUsers: { call: () => '{ getAllUsers { id } }', allowed: [admin], refused: [guest, manager] },
    getBooking: { call: () => `{ getBooking(id: "${booking._id}") { id } }`, allowed: [guest, manager, admin], refused: [stranger, rival] },
    getAllBookings: { call: () => '{ getAllBookings { id } }', allowed: [admin], refused: [guest, manager] },
    getUserBookings: { call: () => `{ getUserBookings(id: "${guest._id}") { id } }`, allowed: [guest, admin], refused: [stranger, manager] },
    getHotelBookings: { call: () => `{ getHotelBookings(id: "${hotel._id}") { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    getRoomBookings: { call: () => `{ getRoomBookings(id: "${room._id}") { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    makeManager: { call: () => `mutation { makeManager(id: "${manager._id}") { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    updateProfile: {
        call: () => `mutation { updateProfile(id: "${guest._id}", name: "N", email: "n@example.com", dob: "2000-01-01T00:00:00.000Z") { id } }`,
        allowed: [guest, admin], refused: [stranger, manager]
    },
    deleteAccount: { call: () => `mutation { deleteAccount(id: "${guest._id}") { id } }`, allowed: [guest, admin], refused: [stranger, manager] },
    blockUser: { call: () => `mutation { blockUser(id: "${guest._id}") { id } }`, allowed: [admin], refused: [guest, manager] },
    addHotel: { call: () => `mutation { addHotel(manager: "${guest._id}", ${hotelDetails}) { id } }`, allowed: [guest], refused: [stranger, manager] },
    updateHotel: { call: () => `mutation { updateHotel(id: "${hotel._id}", ${hotelDetails}) { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    deleteHotel: { call: () => `mutation { deleteHotel(id: "${hotel._id}") { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    addRoom: { call: () => `mutation { addRoom(hotel: "${hotel._id}", roomNumbers: [3], ${roomDetails}) { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    updateRoom: { call: () => `mutation { updateRoom(id: "${room._id}", roomNumbers: [1], ${roomDetails}) { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    deleteRoom: { call: () => `mutation { deleteRoom(id: "${room._id}") { id } }`, allowed: [manager, admin], refused: [guest, rival] },
    addBooking: {
        call: () => `mutation { addBooking(from: "2027-02-01T00:00:00.000Z", to: "2027-02-02T00:00:00.000Z", roomNumbers: [1], paid: false,
            amount: 120, bookedBy: "${guest._id}", room: "${room._id}", hotel: "${hotel._id}") { id } }`,
        allowed: [guest], refused: [stranger, manager]
    },
    cancelBooking: { call: () => `mutation { cancelBooking(id: "${booking._id}") { id } }`, allowed: [guest, manager, admin], refused: [stranger, rival] },
    // Who may pay is covered by payment.test.ts.
    payAmount: { call: () => `mutation { payAmount(tokenId: "t", bookingId: "${booking._id}", bookedBy: "${guest._id}") { id } }`, allowed: [], refused: [stranger, manager] }
}

const open = ['login', 'createUser', 'generateToken', 'requestPasswordReset', 'resetPassword']

test('every query and mutation is either public on purpose or tested here', () => {
    const fields = [schema.getQueryType(), schema.getMutationType()].flatMap(type => Object.keys(type!.getFields()))
    assert.deepEqual(fields.sort(), [...open, ...Object.keys(operations)].sort())
})

for (const [name, { call, allowed, refused }] of Object.entries(operations)) {
    test(`${name} checks the caller`, async () => {
        assert.equal(message(await run(call())), 'Unauthenticated user!')
        for (const user of refused) assert.equal(message(await run(call(), user)), 'You are not allowed to do this.', user.name)
        for (const user of allowed) {
            hotel.roomsMap.clear() // Adding a room takes its number.
            assert.equal(message(await run(call(), user)), undefined, user.name)
        }
    })
}

test('a blocked user can do nothing', async () => {
    guest.isBlocked = true
    assert.equal(message(await run(operations.cancelBooking.call(), guest)), 'This account is blocked.')
})

test('a user without a hotel cannot become a manager', async () => {
    assert.equal(message(await run(`mutation { makeManager(id: "${guest._id}") { id } }`, guest)), 'Please add a hotel first.')
})

test('a booking cannot pair a room with another hotel', async () => {
    room.hotel = rival._id
    assert.equal(message(await run(operations.addBooking.call(), guest)), 'Room ID is wrong.')
})

test("hotels never show their manager's private details, even ones saved by older versions", async () => {
    const old = User.hydrate({ ...manager.toObject(), accessToken: 'stolen', refreshToken: 'stolen' })
    stub(User, 'findById', async (id: unknown) => (String(id) === String(guest._id) ? guest : old))
    const res = await run('{ getAllHotels { manager { name email dob isBlocked accessToken refreshToken } } }', guest)
    assert.deepEqual(JSON.parse(JSON.stringify(res.data)).getAllHotels[0].manager,
        { name: 'Manager', email: 'manager@example.com', dob: null, isBlocked: null, accessToken: null, refreshToken: null })
    assert.match(message(await run('{ getAllHotels { manager { password } } }')) ?? '', /Cannot query field "password"/)
    assert.equal(message(await run('{ getAllHotels { rooms { bookings { id } } } }', guest)), 'You are not allowed to do this.')
})

test('signing up returns tokens that work, without saving them', async () => {
    const res = await run('mutation { createUser(name: "N", username: "n", email: "n@example.com", password: "password", dob: "2000-01-01T00:00:00.000Z") { id accessToken refreshToken } }')
    const { id, accessToken, refreshToken } = res.data!.createUser
    assert.equal(readAccessToken(accessToken), id)
    assert.equal(readRefreshToken(refreshToken), id)
    assert.equal(User.schema.path('accessToken'), undefined)
})

test('forged, mixed up and old tokens are refused', () => {
    const { accessToken, refreshToken } = createTokens('1')
    assert.throws(() => readAccessToken(refreshToken))
    assert.throws(() => readRefreshToken(accessToken), /Unauthorized!/)
    assert.throws(() => readAccessToken(jwt.sign({ email: 'a@example.com' }, 'accessToken')))
    assert.throws(() => readAccessToken(jwt.sign({ type: 'access' }, '', { algorithm: 'none', subject: '1' })))
})

test('nobody can log in with a missing or short secret', () => {
    process.env.JWT_SECRET = 'short'
    assert.throws(() => createTokens('1'), /not set up/)
})
