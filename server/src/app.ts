import cors from 'cors'
import express from 'express'
import { graphqlHTTP } from 'express-graphql'
import { authenticate, requireDatabase } from './middlewares'
import { schema } from './schema'

const app = express()
app.use(cors())
app.use(express.json())
app.use(authenticate)

app.get('/', (req, res) => { res.send('Auth system...') })
app.use('/graphql', requireDatabase, graphqlHTTP({ schema, graphiql: true }))

export default app
