import type { NextFunction, Request, Response } from 'express'
import { connectDB } from '../database'

/** Answers with a clear error instead of crashing when the database cannot be reached. */
export const requireDatabase = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        await connectDB()
    } catch (err) {
        console.error('Database connection failed:', err instanceof Error ? err.message : err)
        res.status(503).json({ errors: [{ message: 'The database is not available. Please try again later.' }] })
        return
    }
    next()
}
