const express = require('express')
const cors = require('cors')
const router = require('./routes/applicationRoutes.js')
const userRouter = require('./routes/userRoutes.js')
const cookieParser = require('cookie-parser')
const errMiddleware = require('./middleware/errmiddleware.js')

const app = express()


const allowedOrigins = [
  "http://localhost:5173",
  "https://job-tracker-frontend-alpha-ivory.vercel.app"
];

app.use(cors({
  origin: allowedOrigins,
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