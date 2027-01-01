// Runs the real GraphQL mutations with the database and Stripe replaced by stand-ins.
const test = require('node:test')
const assert = require('node:assert')
const { graphql } = require('graphql')

process.env.STRIPE_SK = 'sk_test_fake'

const calls = []
let decline = null
const stripePath = require.resolve('stripe')
require.cache[stripePath] = {
    id: stripePath, filename: stripePath, loaded: true,
    exports: class {
        customers = { create: async (params, options) => { calls.push({ type: 'customer', params, options }); return { id: 'cus_1' } } }
        charges = {
            create: async (params, options) => {
                if (decline) throw decline
                calls.push({ type: 'charge', params, options })
                return { id: 'ch_1', paid: true }
            }
        }
    }
}

const schema = require('../schemas/Schema.js')
const User = require('../models/User.js')
const Hotel = require('../models/Hotel.js')
const Room = require('../models/Room.js')
const Booking = require('../models/Booking.js')

const user = new User({ name: 'A', email: 'a@example.com' })
const other = new User({ name: 'B', email: 'b@example.com' })
const hotel = new Hotel({ name: 'H', location: 'X' })
let booking, room, saved

test.beforeEach(() => {
    calls.length = 0
    decline = null
    saved = null
    process.env.STRIPE_SK = 'sk_test_fake'
    room = new Room({ name: 'R', price: 100, hotel: hotel._id })
    room.save = async () => room
    booking = new Booking({ amount: 220, paid: false, bookedBy: user._id })
    User.findById = async id => [user, other].find(u => String(u._id) === String(id)) || null
    Hotel.findById = async () => hotel
    Room.findById = async () => room
    Booking.findById = async () => booking
    Booking.findOne = async () => null
    Booking.findByIdAndUpdate = async (id, update) => { booking.set(update); return booking }
    Booking.prototype.save = async function () { saved = this; return this }
})

const pay = (by = user) => graphql(schema, `mutation { payAmount(tokenId: "tok_1", bookingId: "${booking._id}", bookedBy: "${by._id}") { id paid } }`)
const book = (amount, paid = false) => graphql(schema, `mutation { addBooking(from: "2027-01-02T00:00:00.000Z", to: "2027-01-03T00:00:00.000Z",
    roomNumbers: [1, 2], paid: ${paid}, amount: ${amount}, bookedBy: "${user._id}", people: { children: 0, adults: 2 },
    room: "${room._id}", hotel: "${hotel._id}") { id paid amount } }`)
const message = res => res.errors && res.errors[0].message

test('charges the saved amount once and marks the booking paid', async () => {
    const res = await pay()
    assert.equal(message(res), undefined)
    assert.equal(res.data.payAmount.paid, true)
    const charge = calls.find(c => c.type === 'charge')
    assert.equal(charge.params.amount, 22000)
    assert.equal(charge.params.currency, 'inr')
    assert.match(charge.options.idempotencyKey, new RegExp(`${booking._id}-tok_1`))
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
    const res = await book(220, true)
    assert.equal(message(res), undefined)
    assert.equal(saved.paid, false)
    assert.equal(saved.amount, 220)
})

test('rejects a booking with the wrong price', async () => {
    assert.equal(message(await book(1)), 'The price has changed. Please book again.')
    assert.equal(saved, null)
})
