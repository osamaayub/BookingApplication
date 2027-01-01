const mongoose = require('mongoose')

let connecting = null

// Reuses one connection. After a failure the next request tries again, which matters on
// serverless hosts, where the same process can be kept alive for many requests.
const connectDB = () => {
    if (mongoose.connection.readyState === 1) return Promise.resolve()
    if (!process.env.MONGO_URL) return Promise.reject(new Error('MONGO_URL is not set.'))
    if (!connecting) {
        connecting = mongoose.connect(process.env.MONGO_URL, { serverSelectionTimeoutMS: 8000 })
            .then(() => console.log('DB Connected...'))
            .finally(() => { connecting = null })
    }
    return connecting
}

// Answers with a clear error instead of crashing when the database cannot be reached.
const requireDB = async (req, res, next) => {
    try {
        await connectDB()
    } catch (err) {
        console.error('Database connection failed:', err.message)
        res.status(503).json({ errors: [{ message: 'The database is not available. Please try again later.' }] })
        return
    }
    next()
}

module.exports = { connectDB, requireDB }
