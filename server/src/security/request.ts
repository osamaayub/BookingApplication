import type { Request } from 'express'

export interface AuthRequest extends Request {
    /** From a valid access token. */
    userId?: string
}
