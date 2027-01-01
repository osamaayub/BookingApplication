import assert from 'node:assert'
import test, { beforeEach } from 'node:test'
import bcrypt from 'bcryptjs'
import { graphql } from 'graphql'
import jwt from 'jsonwebtoken'
import { mailer, passwordResetEmail, type Email } from '../src/email'
import { User, type UserDocument } from '../src/models'
import { schema } from '../src/schema'
import { createTokens } from '../src/security'
import { stub } from './stub'

let user: UserDocument
let sent: Email[] = []

// Understands the few filters these queries use.
const matches = (filter: Record<string, unknown>): boolean => Object.entries(filter).every(([key, wanted]) => {
    if (key === '$or') return (wanted as Record<string, unknown>[]).some(matches)
    const value = user.get(key) ?? null
    if (wanted === null || typeof wanted !== 'object') return value === wanted
    return Object.entries(wanted).every(([operator, limit]) => {
        if (operator === '$ne') return value !== limit
        if (operator === '$gt') return value !== null && value > limit
        if (operator === '$lte') return value !== null && value <= limit
        throw new Error(`Unknown operator ${operator}`)
    })
})

beforeEach(() => {
    process.env.JWT_SECRET = 'x'.repeat(32)
    process.env.EMAIL_USER = 'hotel@example.com'
    process.env.EMAIL_PASSWORD = 'secret'
    process.env.CLIENT_URL = 'https://hotel.example/'
    sent = []
    user = new User({ name: 'Guest', email: 'guest@example.com', password: 'old' })
    stub(console, 'error', () => undefined)
    stub(mailer, 'send', async (email: Email) => { sent.push(email) })
    stub(User, 'findById', async () => user)
    stub(User, 'findOneAndUpdate', async (filter: Record<string, unknown>, changes: object) => (matches(filter) ? user.set(changes) : null))
    stub(User, 'updateOne', async (filter: unknown, changes: object) => { user.set(changes) })
})

const run = async (source: string, context: object = {}) => {
    const { data, errors } = await graphql(schema, source, null, context)
    return errors?.[0].message ?? data
}
const ask = (email = 'guest@example.com') => run(`mutation { requestPasswordReset(email: "${email}") }`)
const reset = (token: string, password = 'a new password') => run(`mutation { resetPassword(token: "${token}", password: "${password}") }`)
const tokenIn = (email: Email): string => /https:\/\/hotel\.example\/reset-password#([\w-]+)/.exec(email.text)![1]

test('the link from the email changes the password once', async () => {
    assert.deepEqual({ ...await ask() as object }, { requestPasswordReset: true })
    assert.equal(sent[0].to, 'guest@example.com')
    const token = tokenIn(sent[0])
    assert.ok(!JSON.stringify(user).includes(token), 'the token itself is not saved')

    assert.match(String(await reset(token, 'short')), /at least 8/)
    assert.deepEqual({ ...await reset(token) as object }, { resetPassword: true })
    assert.ok(await bcrypt.compare('a new password', user.password))
    assert.match(String(await reset(token)), /already used/)
})

test('old, wrong and empty links are refused', async () => {
    await ask()
    for (const token of ['', 'wrong', user.resetTokenHash!]) assert.match(String(await reset(token)), /expired/)
    user.resetExpires = new Date(Date.now() - 1)
    assert.match(String(await reset(tokenIn(sent[0]))), /expired/)
    assert.equal(user.password, 'old')
})

test('an unknown email gets the same answer, and repeats send one email', async () => {
    assert.deepEqual(await ask('nobody@example.com'), await ask())
    await ask()
    assert.equal(sent.length, 1)
    user.resetExpires = new Date(Date.now() + 28 * 60 * 1000) // Two minutes later.
    await ask()
    assert.equal(sent.length, 2)
    assert.match(String(await reset(tokenIn(sent[0]))), /expired/, 'only the newest link works')
})

test('a blocked user gets no link', async () => {
    user.isBlocked = true
    await ask()
    assert.equal(sent.length, 0)
})

test('a failed email is reported and can be tried again at once', async () => {
    stub(mailer, 'send', async () => { throw new Error('535 wrong password for hotel@example.com') })
    assert.equal(await ask(), 'The email could not be sent. Please try again later.')
    stub(mailer, 'send', async (email: Email) => { sent.push(email) })
    await ask()
    assert.equal(sent.length, 1)
})

test('says when emails are not set up', async () => {
    delete process.env.EMAIL_PASSWORD
    assert.match(String(await ask()), /not set up/)
})

test('a new password ends the older sessions only', async () => {
    const iat = Math.floor(Date.now() / 1000) - 60
    const old = jwt.sign({ type: 'refresh', iat }, process.env.JWT_SECRET!, { subject: String(user._id), expiresIn: '7d' })
    const refresh = (token: string) => run(`mutation { generateToken(refreshToken: "${token}") { id } }`)
    const me = (tokenIssuedAt: Date) => run(`{ getUser(id: "${user._id}") { id } }`, { userId: String(user._id), tokenIssuedAt })
    assert.equal(typeof await refresh(old), 'object')

    await ask()
    await reset(tokenIn(sent[0]))
    assert.equal(await refresh(old), 'Unauthorized!')
    assert.equal(await me(new Date(iat * 1000)), 'Unauthenticated user!')
    assert.equal(typeof await refresh(createTokens(String(user._id)).refreshToken), 'object')
    assert.equal(typeof await me(new Date()), 'object')
})

test('a name cannot add HTML to the email', () => {
    assert.ok(!passwordResetEmail('a@example.com', '<a href="x">', 'https://x', 30).html.includes('<a href="x">'))
})
