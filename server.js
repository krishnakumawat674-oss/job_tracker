const dotenv = require('dotenv')
dotenv.config({path: '.env'})
const app = require('./src/app.js')
const connectDB = require('./src/db.js')

const startServer = async () => {
await connectDB()

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    return console.log("server is running on PORT", PORT)
})
}

startServer().catch((error) => {
    console.log("Failed to start server:", error)
})