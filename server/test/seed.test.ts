import assert from 'node:assert'
import test from 'node:test'
import bcrypt from 'bcryptjs'
import mongoose, { type Document, type Model } from 'mongoose'
import { Booking, Hotel, Room, User } from '../src/models'
import { connectionHelp, demoHotels, runSeed, seed } from '../src/seed'
import { stub } from './stub'

// Keeps saved documents in memory. Saving still runs the model's own validation.
const memory = <T>(model: Model<T>): (Document & T)[] => {
    const saved: (Document & T)[] = []
    stub(model.prototype, 'save', async function (this: Document & T) {
        await this.validate()
        if (!saved.includes(this)) saved.push(this)
        return this
    })
    stub(model, 'findOne', async (filter: Record<string, unknown>) =>
        saved.find(doc => Object.entries(filter).every(([key, value]) => String(doc.get(key)) === String(value))) ?? null)
    return saved
}

test('seeding adds linked data once', async () => {
    const [users, hotels, rooms, bookings] = [memory(User), memory(Hotel), memory(Room), memory(Booking)]
    const added = await seed('secret')
    assert.equal(added.hotels.length, demoHotels.length)
    assert.equal(users.length, demoHotels.length + 1)
    assert.ok(await bcrypt.compare('secret', users[0].password))

    for (const hotel of hotels) {
        const own = rooms.filter(room => room.hotel.equals(hotel._id))
        const numbers = own.flatMap(room => room.roomNumbers)
        assert.deepEqual(own.map(room => String(room._id)), hotel.rooms.map(String))
        assert.equal(new Set(numbers).size, hotel.totalRooms)
        own.forEach(room => room.roomNumbers.forEach(n => assert.equal(hotel.roomsMap.get(String(n)), room.name)))
        assert.ok(users.find(user => user._id.equals(hotel.manager))?.isManager)
    }
    assert.equal(bookings.length, 1)
    assert.ok(rooms.some(room => room.bookings.some(id => id.equals(bookings[0]._id))))

    const again = await seed('other')
    assert.deepEqual(again, { users: [], hotels: [], bookings: 0 })
    assert.equal(rooms.length, demoHotels.flatMap(hotel => hotel.rooms).length)
})

test('a rejected login explains which password to use', () => {
    assert.match(connectionHelp('bad auth : authentication failed'), /Database Users/)
})

test('a deployment only fills a database without hotels', async () => {
    const [users, hotels] = [memory(User), memory(Hotel), memory(Room), memory(Booking)]
    Object.defineProperty(mongoose.connection, 'readyState', { value: 1, configurable: true })
    stub(mongoose, 'disconnect', async () => undefined)
    stub(console, 'log', () => undefined)

    stub(Hotel, 'exists', async () => ({ _id: 'a real hotel' }))
    assert.equal(await runSeed({ onlyIfEmpty: true }), true)
    assert.equal(users.length + hotels.length, 0)

    stub(Hotel, 'exists', async () => null)
    assert.equal(await runSeed({ onlyIfEmpty: true }), true)
    assert.equal(hotels.length, demoHotels.length)
})
