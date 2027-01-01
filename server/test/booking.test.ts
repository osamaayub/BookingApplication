import assert from 'node:assert'
import test, { beforeEach } from 'node:test'
import mongoose from 'mongoose'
import { Booking, Hotel, Room, User } from '../src/models'
import { bookedBetween } from '../src/modules'
import { createBooking, type NewBooking } from '../src/modules/bookings/booking.service'
import { stub } from './stub'

const guest = new User({ name: 'G', email: 'g@example.com' })
const day = (date: number, hour = 12) => new Date(Date.UTC(2027, 1, date, hour))

let hotel = new Hotel()
let room = new Room()
let saved: InstanceType<typeof Booking>[] = []

interface Overlap { from: { $lte: Date }; to: { $gte: Date }; roomNumbers: { $in: number[] } }

beforeEach(() => {
    saved = []
    hotel = new Hotel({ name: 'H', location: 'L', manager: guest._id, roomsMap: {} })
    room = new Room({ name: 'R', price: 100, hotel: hotel._id, roomNumbers: [1, 2] })
    stub(Hotel, 'findById', async () => hotel)
    stub(Room, 'findById', async () => room)
    stub(room, 'save', async () => room)
    stub(Booking.prototype, 'save', async function (this: InstanceType<typeof Booking>) { saved.push(this) })
    stub(Booking, 'deleteOne', async ({ _id }: { _id: unknown }) => { saved = saved.filter(b => b._id !== _id) })
    // Applies the filter the way MongoDB does.
    stub(Booking, 'findOne', async (filter: Overlap) => saved.find(b =>
        b.from <= filter.from.$lte && b.to >= filter.to.$gte && b.roomNumbers.some(n => filter.roomNumbers.$in.includes(n))) ?? null)
})

const book = (from: Date, to: Date, roomNumbers = [1], changes: Partial<NewBooking> = {}) => createBooking(guest, {
    from, to, roomNumbers, amount: 100 * roomNumbers.length + 20, room: String(room._id), hotel: String(hotel._id), ...changes
})

test('refuses every kind of overlap, and allows free days and rooms', async () => {
    await book(day(10), day(15))
    const overlaps: [Date, Date][] = [
        [day(10), day(15)], [day(8), day(11)], [day(14), day(20)], [day(12), day(13)], [day(5), day(25)],
        [day(15, 20), day(18)] // the same day, at a later hour
    ]
    for (const [from, to] of overlaps) await assert.rejects(book(from, to), /just booked/)
    await book(day(16), day(18))
    await book(day(7), day(9))
    await book(day(10), day(15), [2])
    await assert.rejects(book(day(10), day(15), [1, 2]), /just booked/)
    assert.equal(saved.length, 4)
})

test('takes the booking back when someone else books at the same moment', async () => {
    stub(room, 'save', async () => { throw new mongoose.Error.VersionError(room, 0, []) })
    await assert.rejects(book(day(10), day(12)), /just booked/)
    assert.equal(saved.length, 0)
})

test('refuses dates the wrong way round and rooms of another type', async () => {
    await assert.rejects(book(day(12), day(10)), /before check-in/)
    await assert.rejects(book(day(10), day(12), [9]), /do not belong/)
    await assert.rejects(book(day(10), day(12), [1, 1]), /do not belong/)
    await assert.rejects(book(day(10), day(12), []), /No room selected/)
})

test('the overlap filter covers whole days', () => {
    const { from, to } = bookedBetween(day(10, 15), day(12, 3))
    assert.equal(to.$gte.toISOString(), '2027-02-10T00:00:00.000Z')
    assert.equal(from.$lte.toISOString(), '2027-02-12T23:59:59.999Z')
})
