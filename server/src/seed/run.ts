import { randomBytes } from 'node:crypto'
import { env } from '../config'
import { connectDB, disconnectDB } from '../database'
import { Hotel } from '../models'
import { connectionHelp } from './connectionHelp'
import { seed } from './seed'

/**
 * Connects, adds the demo data and prints what was added. Returns whether it worked.
 * With `onlyIfEmpty`, a database that already has a hotel is left alone.
 */
export const runSeed = async ({ onlyIfEmpty = false } = {}): Promise<boolean> => {
    try {
        await connectDB()
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        console.error(`\nCould not connect: ${message}\n${connectionHelp(message)}`)
        return false
    }

    try {
        if (onlyIfEmpty && await Hotel.exists({})) {
            console.log('The database already has hotels, so no demo data was added.')
            return true
        }
        // Random, because this file is public and the accounts can manage hotels.
        const password = env.seedPassword || randomBytes(9).toString('base64url')
        const added = await seed(password)
        console.log(`\nAdded ${added.hotels.length} hotels, ${added.users.length} users and ${added.bookings} bookings.`)
        added.hotels.forEach(hotel => console.log(`  ${hotel}`))
        if (added.users.length > 0) {
            console.log('\nLog in with any of these:')
            added.users.forEach(email => console.log(`  ${email}`))
            console.log(env.seedPassword
                ? 'Password: the one in SEED_PASSWORD'
                : `Password: ${password}   (write it down, it is not shown again)`)
        }
        return true
    } catch (err) {
        console.error('\nCould not add the data:', err instanceof Error ? err.message : err)
        return false
    } finally {
        await disconnectDB()
    }
}
