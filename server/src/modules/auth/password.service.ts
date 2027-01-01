import { createHash, randomBytes } from 'node:crypto'
import { env } from '../../config'
import { emailIsSetUp, mailer, passwordResetEmail } from '../../email'
import { User } from '../../models'
import { hashNewPassword } from './password'

const MINUTE = 60 * 1000
const LINK_MINUTES = 30

// Only the hash is saved, so nobody can use a link by reading the database.
const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex')

/** Emails a link for choosing a new password. Does nothing when no account has this email. */
export const requestReset = async (email: string): Promise<void> => {
    if (!emailIsSetUp()) {
        console.error('EMAIL_USER and EMAIL_PASSWORD must be set to send password reset emails.')
        throw new Error('Password reset emails are not set up on the server yet.')
    }

    const token = randomBytes(32).toString('base64url')
    const now = Date.now()
    // One email a minute at most, checked and saved in one step so that quick repeats send one.
    const user = await User.findOneAndUpdate(
        {
            email,
            isBlocked: { $ne: true },
            $or: [{ resetExpires: null }, { resetExpires: { $lte: new Date(now + (LINK_MINUTES - 1) * MINUTE) } }]
        },
        { resetTokenHash: hashToken(token), resetExpires: new Date(now + LINK_MINUTES * MINUTE) }
    )
    if (!user) return

    try {
        // After the #, so that the token is never sent to a server or written in its logs.
        await mailer.send(passwordResetEmail(user.email, user.name, `${env.clientUrl}/reset-password#${token}`, LINK_MINUTES))
    } catch (err) {
        console.error('The password reset email could not be sent:', err instanceof Error ? err.message : err)
        await User.updateOne({ _id: user._id }, { resetTokenHash: null, resetExpires: null })
        throw new Error('The email could not be sent. Please try again later.')
    }
}

/** Sets a new password with the token from the email, and signs the user out everywhere. */
export const resetPassword = async (token: string, password: string): Promise<void> => {
    const hash = await hashNewPassword(password)
    // Finds and clears the token in one step, so a link cannot be used twice.
    const user = await User.findOneAndUpdate(
        { resetTokenHash: hashToken(token), resetExpires: { $gt: new Date() }, isBlocked: { $ne: true } },
        { password: hash, passwordChangedAt: new Date(), resetTokenHash: null, resetExpires: null }
    )
    if (!user) throw new Error('This link has expired or was already used. Please ask for a new one.')
}
