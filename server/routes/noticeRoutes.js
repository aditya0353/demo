const express = require('express');
const router = express.Router();
const noticeController = require('../controllers/noticeController');
const { protect } = require('../middleware/auth');

// Admin routes - protect middleware will check if user is admin
router.post('/send', protect, noticeController.sendNotice);
router.get('/all', protect, noticeController.getAllNotices);

// Student routes
router.get('/student', protect, noticeController.getStudentNotices);

module.exports = router;