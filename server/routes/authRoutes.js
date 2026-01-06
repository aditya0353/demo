const express = require('express');
const router = express.Router();
const { registerStudent, loginStudent, loginAdmin } = require('../controllers/authController');

// Student Registration (Admin only - you can add auth middleware later)
router.post('/register', registerStudent);

// Student Login
router.post('/student/login', loginStudent);

// Admin Login
router.post('/admin/login', loginAdmin);

module.exports = router;