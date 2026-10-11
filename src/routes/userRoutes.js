const express = require('express')
const { registeruser, loginUser } = require('../controllers/userController')
// const authMiddleWare = require('../middleware/authmiddleware')

const router = express.Router()

router.post('/register', registeruser)
router.post('/login',loginUser)

module.exports = router