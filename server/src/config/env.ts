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
    /** The address of the website, for links in emails. */
    get clientUrl(): string { return (process.env.CLIENT_URL || 'https://booking-application-ochre.vercel.app').replace(/\/+$/, '') },
    get emailHost(): string { return process.env.EMAIL_HOST || 'smtp.gmail.com' },
    get emailUser(): string | undefined { return process.env.EMAIL_USER },
    /** Google shows app passwords with spaces, which are not part of them. */
    get emailPassword(): string | undefined { return process.env.EMAIL_PASSWORD?.replace(/\s/g, '') },
    get emailFrom(): string | undefined { return process.env.EMAIL_FROM || process.env.EMAIL_USER },
    get seedPassword(): string | undefined { return process.env.SEED_PASSWORD }
}
