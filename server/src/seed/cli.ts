import { runSeed } from './run'

void runSeed().then(worked => {
    if (!worked) process.exitCode = 1
})
