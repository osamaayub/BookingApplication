/** What to do about the most common connection errors. */
export const connectionHelp = (message: string): string => {
    if (/bad auth|authentication failed/i.test(message)) {
        return 'The username or password in MONGO_URL is wrong. Use the database user from Atlas > Database Users, not your Atlas login.'
    }
    if (/is not set/.test(message)) return 'Create server/.env with a line that starts with MONGO_URL='
    if (/scheme/i.test(message)) return 'MONGO_URL must start with mongodb+srv:// or mongodb://'
    if (/ENOTFOUND|querySrv/.test(message)) return 'The cluster address in MONGO_URL is wrong, or your network blocks it.'
    if (/whitelist|could not connect to any servers|timed out/i.test(message)) return 'Allow your IP address in Atlas > Network Access.'
    return ''
}
