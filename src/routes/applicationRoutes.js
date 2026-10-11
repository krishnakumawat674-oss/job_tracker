const express = require('express')
const { createApplication, getApplications, getApplicationById, updateApplication, deleteApplication } = require('../controllers/applicationController.js')
const authMiddleWare = require('../middleware/authmiddleware.js')

const router = express.Router()

router.post('/applications', authMiddleWare, createApplication)
router.get('/applications', authMiddleWare, getApplications)
router.get('/applications/:id', authMiddleWare, getApplicationById)
router.patch('/applications/:id', authMiddleWare, updateApplication)
router.delete('/applications/:id', authMiddleWare, deleteApplication);

module.exports = router