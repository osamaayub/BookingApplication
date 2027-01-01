import nodemailer from 'nodemailer'
import { env } from '../config'

export interface Email {
    to: string
    subject: string
    text: string
    html: string
}

export const emailIsSetUp = (): boolean => Boolean(env.emailUser && env.emailPassword)

/** Sends through Gmail, or through the server in EMAIL_HOST. */
export const sendEmail = async (email: Email): Promise<void> => {
    const transport = nodemailer.createTransport({
        host: env.emailHost,
        port: 465,
        secure: true,
        auth: { user: env.emailUser, pass: env.emailPassword },
        // Shorter than the time a request may take on Vercel.
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 8000
    })
    await transport.sendMail({ from: { name: 'Hotel Booking', address: env.emailFrom ?? '' }, ...email })
}

/** Replaceable in tests. */
export const mailer = { send: sendEmail }
