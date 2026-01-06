const Payment = require('../models/Payment');
const Student = require('../models/Student');
const Seat = require('../models/Seat');

// @desc    Submit payment screenshot
// @route   POST /api/payments/submit
// @access  Private (Student)
exports.submitPayment = async (req, res) => {
  try {
    const { plan, amount, screenshot } = req.body;
    const studentId = req.user.id;

    // Validate input
    if (!plan || !amount || !screenshot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide plan, amount, and screenshot'
      });
    }

    // Get student details
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Calculate plan hours
    const planHours = plan === '6hr' ? 6 : plan === '12hr' ? 12 : 24;

    // Create payment record
    const payment = await Payment.create({
      student: studentId,
      studentName: student.name,
      studentPhone: student.phone,
      amount,
      plan,
      planHours,
      screenshot,
      status: 'pending'
    });

    console.log('✅ Payment submitted:', payment._id);

    res.status(201).json({
      success: true,
      message: 'Payment submitted successfully. Admin will verify soon.',
      payment: {
        id: payment._id,
        amount: payment.amount,
        plan: payment.plan,
        status: payment.status,
        submittedAt: payment.createdAt
      }
    });

  } catch (error) {
    console.error('❌ Submit Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit payment',
      error: error.message
    });
  }
};

// @desc    Get all pending payments (for admin)
// @route   GET /api/payments/pending
// @access  Private (Admin)
exports.getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ status: 'pending' })
      .populate('student', 'name phone email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments
    });

  } catch (error) {
    console.error('❌ Get Pending Payments Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch pending payments',
      error: error.message
    });
  }
};

// @desc    Get all payments (for admin)
// @route   GET /api/payments/all
// @access  Private (Admin)
exports.getAllPayments = async (req, res) => {
  try {
    const { status, limit = 50 } = req.query;
    
    const query = status ? { status } : {};
    
    const payments = await Payment.find(query)
      .populate('student', 'name phone email seatNumber')
      .populate('verifiedBy', 'name username')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      count: payments.length,
      payments
    });

  } catch (error) {
    console.error('❌ Get All Payments Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payments',
      error: error.message
    });
  }
};

// @desc    Verify payment and assign seat
// @route   PUT /api/payments/verify/:paymentId
// @access  Private (Admin)
exports.verifyPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { seatNumber, transactionNote } = req.body;
    const adminId = req.user.id;

    // Find payment
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check if already verified
    if (payment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Payment already ${payment.status}`
      });
    }

    // Update payment status
    payment.status = 'verified';
    payment.verifiedBy = adminId;
    payment.verifiedAt = new Date();
    if (transactionNote) payment.transactionNote = transactionNote;
    await payment.save();

    // Update student subscription
    const student = await Student.findById(payment.student);
    if (student) {
      const now = new Date();
      const daysToAdd = payment.plan === '6hr' ? 30 : payment.plan === '12hr' ? 30 : 30;
      
      student.plan = payment.plan;
      student.planHours = payment.planHours;
      student.fees = payment.amount;
      student.subscriptionStart = now;
      student.subscriptionEnd = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      
      // Assign seat if provided
      if (seatNumber) {
        student.seatNumber = seatNumber;
        
        // Update seat status
        let seat = await Seat.findOne({ seatNumber });
        if (!seat) {
          seat = await Seat.create({ seatNumber });
        }
        seat.isOccupied = true;
        seat.currentStudent = student._id;
        seat.plan = payment.plan;
        seat.subscriptionEnd = student.subscriptionEnd;
        await seat.save();
      }
      
      await student.save();
    }

    console.log('✅ Payment verified:', payment._id);

    res.json({
      success: true,
      message: 'Payment verified successfully',
      payment,
      student
    });

  } catch (error) {
    console.error('❌ Verify Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify payment',
      error: error.message
    });
  }
};

// @desc    Reject payment
// @route   PUT /api/payments/reject/:paymentId
// @access  Private (Admin)
exports.rejectPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { reason } = req.body;
    const adminId = req.user.id;

    // Find payment
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found'
      });
    }

    // Check if already processed
    if (payment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Payment already ${payment.status}`
      });
    }

    // Update payment status
    payment.status = 'rejected';
    payment.verifiedBy = adminId;
    payment.verifiedAt = new Date();
    payment.rejectionReason = reason || 'Payment verification failed';
    await payment.save();

    console.log('❌ Payment rejected:', payment._id);

    res.json({
      success: true,
      message: 'Payment rejected',
      payment
    });

  } catch (error) {
    console.error('❌ Reject Payment Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject payment',
      error: error.message
    });
  }
};

// @desc    Get student's own payments
// @route   GET /api/payments/my-payments
// @access  Private (Student)
exports.getStudentPayments = async (req, res) => {
  try {
    const studentId = req.user.id;

    const payments = await Payment.find({ student: studentId })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      payments
    });

  } catch (error) {
    console.error('❌ Get Student Payments Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your payments',
      error: error.message
    });
  }
};