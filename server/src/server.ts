import app from './app'
import { env } from './config'

// Vercel imports the app; everywhere else it listens on a port.
if (require.main === module) {
    app.listen(env.port, () => console.log(`Server is running on port ${env.port}...`))
}

export default app
