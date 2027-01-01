import bcrypt from 'bcryptjs'

const MIN_LENGTH = 8

/** Checks a new password and returns its hash. Passwords from before this rule still work. */
export const hashNewPassword = async (password: string): Promise<string> => {
    if (password.length < MIN_LENGTH) throw new Error(`The password needs at least ${MIN_LENGTH} characters.`)
    return bcrypt.hash(password, 12)
}
