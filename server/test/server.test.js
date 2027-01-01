const test = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')

process.env.MONGO_URL = ''
const app = require('../server.js')

const query = async (base) => {
    const res = await fetch(`${base}/graphql?query={__typename}`)
    return { status: res.status, body: await res.json() }
}

test('survives a missing or failing database and recovers', async (t) => {
    const server = app.listen(0)
    t.after(() => server.close())
    const base = `http://127.0.0.1:${server.address().port}`

    assert.equal((await fetch(base)).status, 200)

    const missing = await query(base)
    assert.equal(missing.status, 503)
    assert.match(missing.body.errors[0].message, /database is not available/)

    process.env.MONGO_URL = 'mongodb://example/test'
    let attempts = 0
    mongoose.connect = async () => { if (++attempts === 1) throw new Error('refused') }
    assert.equal((await query(base)).status, 503)

    const ok = await query(base)
    assert.equal(ok.status, 200)
    assert.ok(ok.body.data.__typename)
    assert.equal(attempts, 2)
})
