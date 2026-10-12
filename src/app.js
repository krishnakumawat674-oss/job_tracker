const express = require('express')
const router = require('./routes/applicationRoutes.js')
const userRouter = require('./routes/userRoutes.js')
const cookieParser = require('cookie-parser')
const errMiddleware = require('./middleware/errmiddleware.js')

const app = express()

app.use(express.json())
app.use(cookieParser())


app.get('/', (req, res) => {
return res.json("Landing Page")
})

app.use(router)
app.use(userRouter)


app.use(errMiddleware)

module.exports = app