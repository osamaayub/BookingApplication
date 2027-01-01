import Stripe from 'stripe'
import { env } from '../../config'

export const CURRENCY = 'inr'

let client: Stripe | undefined

// Created on first use, so the server still starts without a key and the error says what is missing.
export const getStripe = (): Stripe => {
    if (!env.stripeSecretKey) {
        console.error('STRIPE_SK is not set, so payments are unavailable.')
        throw new Error('Payments are not set up on the server.')
    }
    client ??= new Stripe(env.stripeSecretKey, { apiVersion: '2020-08-27' })
    return client
}
