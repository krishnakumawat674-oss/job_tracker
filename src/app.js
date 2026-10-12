const express = require('express')
const cors = require('cors')
const router = require('./routes/applicationRoutes.js')
const userRouter = require('./routes/userRoutes.js')
const cookieParser = require('cookie-parser')
const errMiddleware = require('./middleware/errmiddleware.js')

const app = express()

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json())
app.use(cookieParser())


app.get('/', (req, res) => {
return res.json("Landing Page")
})

app.use(router)
app.use(userRouter)


app.use(errMiddleware)

module.exports = app