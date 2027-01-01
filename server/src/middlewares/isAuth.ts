import type { NextFunction, Request, Response } from 'express'
import { readAccessToken } from '../utils/tokens'

export interface AuthRequest extends Request {
    isAuth?: boolean
    email?: string
}

const isAuth = (req: AuthRequest, res: Response, next: NextFunction): void => {
    req.isAuth = false
    const token = req.get('Authorization')?.split(' ')[1]
    if (token) {
        try {
            req.email = readAccessToken(token)
            req.isAuth = true
        } catch {
            // An invalid or expired token is treated as signed out.
        }
    }
    next()
}

export default isAuth
