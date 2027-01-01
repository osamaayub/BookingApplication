import jwt from 'jsonwebtoken'
import { env } from '../config'

type TokenType = 'access' | 'refresh'

export const ACCESS_TOKEN_EXP = '4h'
export const REFRESH_TOKEN_EXP = '7d'

const MIN_SECRET_LENGTH = 32

const getSecret = (): string => {
    const secret = env.jwtSecret
    if (!secret || secret.length < MIN_SECRET_LENGTH) {
        console.error(`JWT_SECRET must be set to at least ${MIN_SECRET_LENGTH} random characters, so nobody can log in.`)
        throw new Error('Logging in is not set up on the server.')
    }
    return secret
}

const sign = (userId: string, type: TokenType, expiresIn: string): string =>
    jwt.sign({ type }, getSecret(), { subject: userId, expiresIn })

/** Returns the user ID in a token, or throws when the token is not valid or is of the other type. */
const read = (token: string, type: TokenType): string => {
    const payload = jwt.verify(token, getSecret(), { algorithms: ['HS256'] })
    if (typeof payload === 'string' || payload.type !== type || !payload.sub) throw new Error('Wrong token.')
    return payload.sub
}

// Tokens hold the user's ID rather than the email, which the user can change.
export const createTokens = (userId: string) => ({
    accessToken: sign(userId, 'access', ACCESS_TOKEN_EXP),
    refreshToken: sign(userId, 'refresh', REFRESH_TOKEN_EXP)
})

export const readAccessToken = (token: string): string => read(token, 'access')

/** When a token was made, to the second. Only for tokens that were checked already. */
export const readIssuedAt = (token: string): Date => {
    const payload = jwt.decode(token)
    return new Date(typeof payload === 'object' && payload?.iat ? payload.iat * 1000 : 0)
}

export const readRefreshToken = (token: string): string => {
    try {
        return read(token, 'refresh')
    } catch {
        throw new Error('Unauthorized!')
    }
}
