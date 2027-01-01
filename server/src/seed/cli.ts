import { randomBytes } from 'node:crypto'
import { env } from '../config'
import { connectDB, disconnectDB } from '../database'
import { connectionHelp, seed } from '.'

const run = async (): Promise<void> => {
    try {
        await connectDB()
    } catch (err) {
        const message = err instanceof Error ? err.message : String(err)
        console.error(`\nCould not connect: ${message}\n${connectionHelp(message)}`)
        process.exitCode = 1
        return
    }

    try {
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
    } catch (err) {
        console.error('\nCould not add the data:', err instanceof Error ? err.message : err)
        process.exitCode = 1
    } finally {
        await disconnectDB()
    }
}

void run()
