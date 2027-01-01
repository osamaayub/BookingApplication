// Load .env first: the schema files read STRIPE_SK as soon as they are required.
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const {graphqlHTTP} = require('express-graphql')
const mongoose = require('mongoose')
const schema = require("./schemas/Schema.js")
const isAuth = require('./middlewares/isAuth.js')

const app = express()
app.use(cors())
app.use(express.json())
app.use(isAuth)

const mongoURL = process.env.MONGO_URL
mongoose.connect(mongoURL, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
mongoose.connection.once('open', () => console.log("DB Connected..."))

app.use("/graphql", graphqlHTTP({
    schema,
    graphiql: true
}))
const port = process.env.PORT || 8080;
app.listen(port, () => console.log("Sever is running..."))
app.get('/', (req,res) => res.send("Auth system..."))