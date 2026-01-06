const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { auth: authMiddleware } = require('../middleware/auth');
const Payment = require('../models/Payment');
const Student = require('../models/Student');

// ========================================
// SECURE FILE STORAGE CONFIGURATION
// ========================================

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate secure filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedOriginalName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    const ext = path.extname(sanitizedOriginalName);
    cb(null, `payment-${uniqueSuffix}${ext}`);
  }
});

// ========================================
// FILE FILTER - SECURITY
// Only allow specific image types
// ========================================
const fileFilter = (req, file, cb) => {
  // Allowed MIME types
  const allowedMimeTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp'
  ];

  // Allowed extensions
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  // Check both MIME type and extension
  if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
  }
};

// ========================================
// CONFIGURE MULTER WITH LIMITS
// ========================================
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB maximum
    files: 1, // Only 1 file per upload
    fieldSize: 10 * 1024 * 1024 // 10MB field size
  }
});

// ========================================
// SUBMIT PAYMENT WITH SECURE UPLOAD
// ========================================
router.post('/submit', authMiddleware, upload.single('screenshot'), async (req, res) => {
  try {
    // Validate file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Payment screenshot is required'
      });
    }

    // Validate required fields
    const { plan } = req.body;
    if (!plan) {
      // Delete uploaded file if validation fails
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'Payment plan is required'
      });
    }

    // Get student details
    const student = await Student.findById(req.user.id);
    if (!student) {
      // Delete uploaded file if student not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check for existing pending payment
    const existingPayment = await Payment.findOne({
      studentId: student._id,
      status: 'pending'
    });

    if (existingPayment) {
      // Delete uploaded file if payment already pending
      fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: 'You already have a pending payment. Please wait for verification.'
      });
    }

    // Create payment record with secure file path
    const payment = new Payment({
      studentId: student._id,
      studentName: student.name,
      studentPhone: student.phone,
      plan: plan,
      screenshotUrl: `/uploads/${req.file.filename}`, // Store relative path
      status: 'pending'
    });

    await payment.save();

    res.status(201).json({
      success: true,
      message: 'Payment submitted successfully. Waiting for admin verification.',
      payment: {
        id: payment._id,
        status: payment.status,
        submittedAt: payment.createdAt
      }
    });

  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error deleting file:', unlinkError);
      }
    }

    console.error('Payment submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting payment'
    });
  }
});

// ========================================
// GET PENDING PAYMENTS (Admin only)
// ========================================
router.get('/pending', authMiddleware, async (req, res) => {
  try {
    // Check if user is admin (role is already in req.user from auth middleware)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    const payments = await Payment.find({ status: 'pending' })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      payments
    });

  } catch (error) {
    console.error('Error fetching pending payments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payments'
    });
  }
});

// ========================================
// VERIFY PAYMENT (Admin only)
// ========================================
router.put('/:paymentId/verify', authMiddleware, async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { status } = req.body; // 'verified' or 'rejected'

    // Check if user is admin (role is already in req.user from auth middleware)
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    // Validate status
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be "verified" or "rejected"'
      });
    }

    // Find payment
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Update payment status
    payment.status = status;
    payment.verifiedAt = new Date();
    await payment.save();

    // If verified, update student subscription
    if (status === 'verified') {
      const student = await Student.findById(payment.studentId);
      if (student) {
        // Calculate subscription dates
        const startDate = new Date();
        const endDate = new Date(startDate);
        
        // Add days based on plan
        const planDays = {
          '12hrs': 30,
          '24hrs': 30,
          'monthly': 30
        };
        endDate.setDate(endDate.getDate() + (planDays[payment.plan] || 30));

        // Update student subscription
        student.subscription = {
          active: true,
          startDate: startDate,
          endDate: endDate,
          plan: payment.plan,
          lastPaymentId: payment._id
        };

        await student.save();
      }
    }

    // If rejected, optionally delete the screenshot
    if (status === 'rejected' && payment.screenshotUrl) {
      try {
        const filePath = path.join(__dirname, '..', payment.screenshotUrl);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (deleteError) {
        console.error('Error deleting rejected screenshot:', deleteError);
        // Continue anyway, don't fail the request
      }
    }

    res.json({
      success: true,
      message: `Payment ${status} successfully`,
      payment
    });

  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment'
    });
  }
});

// ========================================
// GET PAYMENT HISTORY (Student)
// ========================================
router.get('/my-payments', authMiddleware, async (req, res) => {
  try {
    const payments = await Payment.find({ studentId: req.user.id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      payments
    });

  } catch (error) {
    console.error('Error fetching payment history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history'
    });
  }
});

// ========================================
// ERROR HANDLER MIDDLEWARE
// ========================================
router.use((error, req, res, next) => {
  // Multer errors
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File size too large. Maximum size is 5MB.'
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Only 1 file allowed.'
      });
    }
  }

  // Custom file filter errors
  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  // Generic error
  res.status(500).json({
    success: false,
    message: 'File upload error'
  });
});

module.exports = router;