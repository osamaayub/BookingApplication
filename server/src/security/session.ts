import type { UserDocument } from '../models'
import { ACCESS_TOKEN_EXP, createTokens, REFRESH_TOKEN_EXP } from './tokens'

/** The user as sent to the client after signing in, with fresh tokens and without the password. */
export const withTokens = (user: UserDocument) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    name: user.name,
    dob: user.dob,
    isAdmin: user.isAdmin,
    isManager: user.isManager,
    isBlocked: user.isBlocked,
    joined: user.joined,
    accessTokenExp: ACCESS_TOKEN_EXP,
    refreshTokenExp: REFRESH_TOKEN_EXP,
    ...createTokens(user._id.toString())
})

export type Session = ReturnType<typeof withTokens>
