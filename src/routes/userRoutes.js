const express = require('express')
const { registeruser, loginUser, getCurrentUser } = require('../controllers/userController')
const authMiddleWare = require('../middleware/authmiddleware')

const router = express.Router()

router.post('/register', registeruser)
router.post('/login',loginUser)
router.get('/me', authMiddleWare , getCurrentUser)

module.exports = router