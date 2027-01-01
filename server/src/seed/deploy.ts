import { runSeed } from './run'

// Runs in every Vercel build. Only the live deployment fills its database, and only when it
// has no hotels yet. A problem here is printed but never stops the deployment.
if (process.env.VERCEL_ENV === 'production') void runSeed({ onlyIfEmpty: true })
