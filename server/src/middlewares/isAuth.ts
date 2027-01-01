import type { NextFunction, Request, Response } from 'express'
import { readAccessToken } from '../utils/tokens'

export interface AuthRequest extends Request {
    /** From a valid access token. Resolvers decide what the user may do, with utils/access. */
    userId?: string
}

const isAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
    const token = req.get('Authorization')?.split(' ')[1]
    if (token) {
        try {
            req.userId = readAccessToken(token)
        } catch {
            // An invalid or expired token is treated as signed out.
        }
    }
    next()
}

export default isAuth
