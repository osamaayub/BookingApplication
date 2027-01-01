import type { UserDocument } from '../models/User'
import { createTokens } from './tokens'

/** The user as sent to the client after signing in, with fresh tokens and without the password. */
export const withTokens = (user: UserDocument) => ({
    id: user._id,
    username: user.username,
    email: user.email,
    name: user.name,
    dob: user.dob,
    accessTokenExp: user.accessTokenExp,
    refreshTokenExp: user.refreshTokenExp,
    isAdmin: user.isAdmin,
    isManager: user.isManager,
    isBlocked: user.isBlocked,
    joined: user.joined,
    ...createTokens(user.email)
})
