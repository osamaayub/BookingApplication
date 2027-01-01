import type { NextFunction, Request, Response } from 'express'
import mongoose from 'mongoose'

let connecting: Promise<void> | null = null

// Reuses one connection. After a failure the next request tries again, which matters on
// serverless hosts, where the same process can be kept alive for many requests.
export const connectDB = (): Promise<void> => {
    if (mongoose.connection.readyState === 1) return Promise.resolve()
    const url = process.env.MONGO_URL || process.env.MONGODB_URL
    if (!url) return Promise.reject(new Error('MONGO_URL (or MONGODB_URL) is not set.'))
    if (!connecting) {
        connecting = mongoose.connect(url, { serverSelectionTimeoutMS: 8000 })
            .then(() => console.log('DB Connected...'))
            .finally(() => { connecting = null })
    }
    return connecting
}

// Answers with a clear error instead of crashing when the database cannot be reached.
export const requireDB = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
        await connectDB()
    } catch (err) {
        console.error('Database connection failed:', err instanceof Error ? err.message : err)
        res.status(503).json({ errors: [{ message: 'The database is not available. Please try again later.' }] })
        return
    }
    next()
}
