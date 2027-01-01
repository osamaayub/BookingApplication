import jwt from 'jsonwebtoken'

interface TokenPayload {
    email: string
}

const ACCESS_SECRET = 'accessToken'
const REFRESH_SECRET = 'refreshToken'

export const ACCESS_TOKEN_EXP = '4h'
export const REFRESH_TOKEN_EXP = '7d'

export const createTokens = (email: string) => ({
    accessToken: jwt.sign({ email }, ACCESS_SECRET, { expiresIn: ACCESS_TOKEN_EXP }),
    refreshToken: jwt.sign({ email }, REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXP })
})

/** Returns the email in the token, or throws when the token is not valid. */
export const readAccessToken = (token: string): string =>
    (jwt.verify(token, ACCESS_SECRET) as TokenPayload).email

export const readRefreshToken = (token: string): string => {
    try {
        return (jwt.verify(token, REFRESH_SECRET) as TokenPayload).email
    } catch {
        throw new Error('Unauthorized!')
    }
}
