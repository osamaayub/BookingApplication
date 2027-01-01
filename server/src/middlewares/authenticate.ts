import type { NextFunction, Response } from 'express'
import { readAccessToken, readIssuedAt, type AuthRequest } from '../security'

/** Adds the user's ID to the request. Resolvers decide what the user may do, with the security rules. */
export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const token = req.get('Authorization')?.split(' ')[1]
    if (token) {
        try {
            req.userId = readAccessToken(token)
            req.tokenIssuedAt = readIssuedAt(token)
        } catch {
            // An invalid or expired token is treated as signed out.
        }
    }
    next()
}
