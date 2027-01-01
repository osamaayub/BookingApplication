import 'dotenv/config'

/**
 * Every environment variable the server uses. They are read when needed, not at startup,
 * so a missing one only affects the feature that needs it.
 */
export const env = {
    get port(): string | number { return process.env.PORT || 8080 },
    get mongoUrl(): string | undefined { return process.env.MONGO_URL || process.env.MONGODB_URL },
    get jwtSecret(): string | undefined { return process.env.JWT_SECRET },
    get stripeSecretKey(): string | undefined { return process.env.STRIPE_SK },
    get seedPassword(): string | undefined { return process.env.SEED_PASSWORD }
}
