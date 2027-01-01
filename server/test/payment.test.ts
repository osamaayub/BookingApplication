// Runs the real GraphQL mutations with the database and Stripe replaced by stand-ins.
import assert from 'node:assert'
import test, { beforeEach } from 'node:test'
import { graphql, type ExecutionResult } from 'graphql'
import Booking from '../src/models/Booking'
import Hotel from '../src/models/Hotel'
import Room from '../src/models/Room'
import User from '../src/models/User'
import schema from '../src/schemas/Schema'
import { getStripe } from '../src/utils/payment'
import { stub } from './stub'

process.env.STRIPE_SK = 'sk_test_fake'
const stripe = getStripe()

interface Call {
    type: 'customer' | 'charge'
    params: { amount?: number; currency?: string }
    options: { idempotencyKey: string }
}

const user = new User({ name: 'A', email: 'a@example.com' })
const other = new User({ name: 'B', email: 'b@example.com' })
const hotel = new Hotel({ name: 'H', location: 'X', manager: user._id, roomsMap: {} })
let calls: Call[] = []
let decline: Error | null = null
let booking = new Booking()
let room = new Room()
let saved: InstanceType<typeof Booking> | null = null

beforeEach(() => {
    calls = []
    decline = null
    saved = null
    process.env.STRIPE_SK = 'sk_test_fake'
    room = new Room({ name: 'R', price: 100, hotel: hotel._id })
    booking = new Booking({ amount: 220, paid: false, bookedBy: user._id })

    stub(stripe.customers, 'create', async (params: Call['params'], options: Call['options']) => {
        calls.push({ type: 'customer', params, options })
        return { id: 'cus_1' }
    })
    stub(stripe.charges, 'create', async (params: Call['params'], options: Call['options']) => {
        if (decline) throw decline
        calls.push({ type: 'charge', params, options })
        return { id: 'ch_1', paid: true }
    })
    stub(room, 'save', async () => room)
    stub(User, 'findById', async (id: unknown) => [user, other].find(u => String(u._id) === String(id)) ?? null)
    stub(Hotel, 'findById', async () => hotel)
    stub(Room, 'findById', async () => room)
    stub(Booking, 'findById', async () => booking)
    stub(Booking, 'findOne', async () => null)
    stub(Booking, 'findByIdAndUpdate', async (id: unknown, update: object) => booking.set(update))
    stub(Booking.prototype, 'save', async function (this: InstanceType<typeof Booking>) { saved = this; return this })
})

const pay = (by = user) => graphql(schema, `mutation {
    payAmount(tokenId: "tok_1", bookingId: "${booking._id}", bookedBy: "${by._id}") { id paid }
}`, null, { userId: String(by._id) })
const book = (amount: number, { paid = false, from = '2027-01-02', to = '2027-01-03' } = {}) => graphql(schema, `mutation {
    addBooking(from: "${from}T00:00:00.000Z", to: "${to}T00:00:00.000Z", roomNumbers: [1, 2], paid: ${paid},
        amount: ${amount}, bookedBy: "${user._id}", people: { children: 0, adults: 2 },
        room: "${room._id}", hotel: "${hotel._id}") { id paid amount }
}`, null, { userId: String(user._id) })
const message = (res: ExecutionResult) => res.errors?.[0].message

test('charges the saved amount once and marks the booking paid', async () => {
    const res = await pay()
    assert.equal(message(res), undefined)
    assert.equal(res.data?.payAmount.paid, true)
    const charge = calls.find(c => c.type === 'charge')
    assert.equal(charge?.params.amount, 22000)
    assert.equal(charge?.params.currency, 'inr')
    assert.match(charge?.options.idempotencyKey ?? '', new RegExp(`${booking._id}-tok_1`))
    assert.equal(booking.chargeId, 'ch_1')
})

test('does not charge a booking that is already paid', async () => {
    await pay()
    assert.equal(message(await pay()), 'This booking is already paid.')
    assert.equal(calls.filter(c => c.type === 'charge').length, 1)
})

test("does not charge for another user's booking", async () => {
    assert.equal(message(await pay(other)), 'This booking belongs to another user.')
    assert.equal(calls.length, 0)
})

test('shows card errors but hides other Stripe errors', async () => {
    decline = Object.assign(new Error('Your card was declined.'), { type: 'StripeCardError' })
    assert.equal(message(await pay()), 'Your card was declined.')
    decline = Object.assign(new Error('Invalid API Key'), { type: 'StripeAuthenticationError' })
    assert.equal(message(await pay()), 'Payment failed.')
    assert.equal(booking.paid, false)
})

test('reports a missing Stripe key clearly', async () => {
    delete process.env.STRIPE_SK
    assert.equal(message(await pay()), 'Payments are not set up on the server.')
})

test('a new booking is never saved as paid, whatever the client sends', async () => {
    assert.equal(message(await book(220, { paid: true })), undefined)
    assert.equal(saved?.paid, false)
    assert.equal(saved?.amount, 220)
})

test('rejects a booking with the wrong price', async () => {
    assert.equal(message(await book(1)), 'The price has changed. Please book again.')
    assert.equal(saved, null)
})

test('counts the days of a booking that crosses into the next month', async () => {
    await book(220, { from: '2027-01-30', to: '2027-02-02' })
    assert.equal(saved?.days, 4)
})
