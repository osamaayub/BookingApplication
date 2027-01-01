import assert from 'node:assert'
import type { AddressInfo } from 'node:net'
import test, { after, beforeEach } from 'node:test'
import mongoose from 'mongoose'
import app from '../src/server'
import { stub } from './stub'

const server = app.listen(0)
after(() => { server.close() })
const base = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`

beforeEach(() => {
    process.env.MONGO_URL = ''
    process.env.MONGODB_URL = ''
})

const query = async (text = '{ __typename }', headers: Record<string, string> = {}) => {
    const res = await fetch(`${base()}/graphql?query=${encodeURIComponent(text)}`, { headers })
    return { status: res.status, body: await res.json() as { data?: Record<string, unknown>; errors?: { message: string }[] } }
}

test('survives a missing or failing database and recovers', async () => {
    assert.equal((await fetch(base())).status, 200)

    const missing = await query()
    assert.equal(missing.status, 503)
    assert.match(missing.body.errors?.[0].message ?? '', /database is not available/)

    process.env.MONGO_URL = 'mongodb://example/test'
    let attempts = 0
    stub(mongoose, 'connect', async () => { if (++attempts === 1) throw new Error('refused') })
    assert.equal((await query()).status, 503)

    const ok = await query()
    assert.equal(ok.status, 200)
    assert.equal(ok.body.data?.__typename, 'Query')
    assert.equal(attempts, 2)
})

test('accepts MONGODB_URL as another name for MONGO_URL', async () => {
    process.env.MONGODB_URL = 'mongodb://other/test'
    let used = ''
    stub(mongoose, 'connect', async (url: string) => { used = url })
    assert.equal((await query()).status, 200)
    assert.equal(used, 'mongodb://other/test')
})

test('getUser needs a valid token', async () => {
    process.env.MONGO_URL = 'mongodb://example/test'
    stub(mongoose, 'connect', async () => undefined)
    const res = await query('{ getUser(id: "1") { id } }', { Authorization: 'Bearer nonsense' })
    assert.equal(res.body.errors?.[0].message, 'Unauthenticated user!')
})
