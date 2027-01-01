import 'dotenv/config' // First, so .env is loaded before anything reads process.env.
import cors from 'cors'
import express from 'express'
import { graphqlHTTP } from 'express-graphql'
import isAuth from './middlewares/isAuth'
import schema from './schemas/Schema'
import { requireDB } from './utils/db'

const app = express()
app.use(cors())
app.use(express.json())
app.use(isAuth)

app.get('/', (req, res) => { res.send('Auth system...') })
app.use('/graphql', requireDB, graphqlHTTP({ schema, graphiql: true }))

// Vercel imports the app; everywhere else it listens on a port.
if (require.main === module) {
    const port = process.env.PORT || 8080
    app.listen(port, () => console.log(`Server is running on port ${port}...`))
}

export default app
