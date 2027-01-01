import Stripe from 'stripe'

/** Flat tax added to every booking, in rupees. Keep in sync with client/src/utils/payment.ts. */
export const TAX = 20
export const CURRENCY = 'inr'

let client: Stripe | undefined

// Created on first use, so the server still starts without a key and the error says what is missing.
export const getStripe = (): Stripe => {
    if (!process.env.STRIPE_SK) {
        console.error('STRIPE_SK is not set, so payments are unavailable.')
        throw new Error('Payments are not set up on the server.')
    }
    client ??= new Stripe(process.env.STRIPE_SK, { apiVersion: '2020-08-27' })
    return client
}

export const bookingTotal = (roomPrice: number, roomCount: number): number => roomPrice * roomCount + TAX
