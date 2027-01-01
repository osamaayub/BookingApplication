import assert from 'node:assert'
import test from 'node:test'
import bcrypt from 'bcryptjs'
import { graphql } from 'graphql'
import Booking from '../src/models/Booking'
import Hotel from '../src/models/Hotel'
import Room from '../src/models/Room'
import User from '../src/models/User'
import schema from '../src/schemas/Schema'
import { readAccessToken } from '../src/utils/tokens'
import { stub } from './stub'

process.env.JWT_SECRET = 'x'.repeat(32)

const manager = new User({ name: 'M', email: 'm@example.com' })
const hotel = new Hotel({ name: 'H', location: 'Lahore', totalRooms: 5, manager: manager._id, roomsMap: { 1: 'R', 2: 'R' } })
const from = '2027-01-02T00:00:00.000Z'
const to = '2027-01-03T00:00:00.000Z'

test('search only looks in the requested place and subtracts booked rooms', async () => {
    let filter: unknown
    stub(Hotel, 'find', (f: unknown) => { filter = f; return { collation: async () => [hotel] } })
    stub(Booking, 'find', () => ({ collation: async () => [
        new Booking({ hotel: hotel._id, roomNumbers: [1, 2] }),
        new Booking({ hotel: hotel._id, roomNumbers: [2] })
    ] }))
    const res = await graphql(schema, `{ searchHotels(location: "Lahore", from: "${from}", to: "${to}", occupancy: 2) { hotel { name } rooms } }`)
    assert.equal(res.errors, undefined)
    assert.deepEqual(filter, { location: 'Lahore' })
    assert.deepEqual(JSON.parse(JSON.stringify(res.data)), { searchHotels: [{ hotel: { name: 'H' }, rooms: 3 }] })
})

test('updating a room releases the numbers it no longer uses', async () => {
    const before = new Room({ name: 'R', hotel: hotel._id, roomNumbers: [1, 2] })
    const after = new Room({ name: 'R', hotel: hotel._id, roomNumbers: [2, 3] })
    stub(Room, 'findById', async () => before)
    stub(Room, 'findByIdAndUpdate', async () => after)
    stub(Hotel, 'findById', async () => hotel)
    stub(hotel, 'save', async () => hotel)
    stub(User, 'findById', async () => manager)
    const res = await graphql(schema, `mutation { updateRoom(id: "${before._id}", name: "R", description: "d", occupancy: 2, price: 10, roomNumbers: [2, 3]) { name } }`, null, { userId: String(manager._id) })
    assert.equal(res.errors, undefined)
    assert.deepEqual([...hotel.roomsMap.keys()].sort(), ['2', '3'])
})

test('login checks the password and returns working tokens', async () => {
    const user = new User({ name: 'U', email: 'u@example.com', password: await bcrypt.hash('right', 4) })
    stub(User, 'findOne', async () => user)
    const login = (password: string) => graphql(schema, `{ login(email: "u@example.com", password: "${password}") { id accessToken } }`)
    assert.equal((await login('wrong')).errors?.[0].message, 'Password is incorrect.')
    const res = await login('right')
    assert.equal(readAccessToken(res.data?.login.accessToken), String(user._id))
})
