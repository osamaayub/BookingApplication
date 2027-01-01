const Stripe = require('stripe')

// Flat tax added to every booking, in rupees. Keep in sync with client/src/utils/payment.js.
const TAX = 20
const CURRENCY = 'inr'

let client

// Created on first use, so the server still starts without a key and the error says what is missing.
const getStripe = () => {
    if (!process.env.STRIPE_SK) {
        console.error('STRIPE_SK is not set, so payments are unavailable.')
        throw new Error('Payments are not set up on the server.')
    }
    if (!client) client = new Stripe(process.env.STRIPE_SK)
    return client
}

const bookingTotal = (roomPrice, roomCount) => roomPrice * roomCount + TAX

module.exports = { TAX, CURRENCY, getStripe, bookingTotal }
