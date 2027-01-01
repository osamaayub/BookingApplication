import bcrypt from 'bcryptjs'
import { User } from '../../models'
import { checkNotBlocked, isOutdated, readIssuedAt, readRefreshToken, withTokens, type Session } from '../../security'
import { hashNewPassword } from './password'

export interface Credentials {
    email: string
    password: string
}

export interface NewUser extends Credentials {
    name: string
    username: string
    dob: Date
}

export const login = async ({ email, password }: Credentials): Promise<Session> => {
    const user = await User.findOne({ email })
    if (!user) throw new Error('User does not exist.')
    if (!await bcrypt.compare(password, user.password)) throw new Error('Password is incorrect.')
    checkNotBlocked(user)
    return withTokens(user)
}

export const register = async ({ name, username, dob, email, password }: NewUser): Promise<Session> => {
    if (await User.findOne({ email })) throw new Error('User already exists.')
    const user = new User({ name, username, dob, email, password: await hashNewPassword(password) })
    const session = withTokens(user) // First, so no account is saved when tokens cannot be made.
    await user.save()
    return session
}

export const refreshSession = async (refreshToken: string): Promise<Session> => {
    const user = await User.findById(readRefreshToken(refreshToken))
    if (!user || user.isBlocked || isOutdated(user, readIssuedAt(refreshToken))) throw new Error('Unauthorized!')
    return withTokens(user)
}
