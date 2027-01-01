// Load .env before anything that reads process.env.
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const {graphqlHTTP} = require('express-graphql')
const schema = require("./schemas/Schema.js")
const isAuth = require('./middlewares/isAuth.js')
const { requireDB } = require('./utils/db.js')

const app = express()
app.use(cors())
app.use(express.json())
app.use(isAuth)

app.get('/', (req, res) => res.send("Auth system..."))
app.use("/graphql", requireDB, graphqlHTTP({
    schema,
    graphiql: true
}))

// Vercel imports the app; everywhere else it listens on a port.
if (require.main === module) {
    const port = process.env.PORT || 8080;
    app.listen(port, () => console.log(`Server is running on port ${port}...`))
}

module.exports = app
