import mongoose from 'mongoose'
import { env } from '../config'

let connecting: Promise<void> | null = null

// Reuses one connection. After a failure the next request tries again, which matters on
// serverless hosts, where the same process can be kept alive for many requests.
export const connectDB = (): Promise<void> => {
    if (mongoose.connection.readyState === 1) return Promise.resolve()
    if (!env.mongoUrl) return Promise.reject(new Error('MONGO_URL (or MONGODB_URL) is not set.'))
    if (!connecting) {
        connecting = mongoose.connect(env.mongoUrl, { serverSelectionTimeoutMS: 8000 })
            .then(() => console.log('DB Connected...'))
            .finally(() => { connecting = null })
    }
    return connecting
}

export const disconnectDB = (): Promise<void> => mongoose.disconnect()
