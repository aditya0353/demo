const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middleware/auth');
const User = require('../models/User');

// Get all students (admin only)
router.get('/all', auth, adminAuth, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' })
      .select('name phone email seatNumber plan subscriptionStart subscriptionEnd')
      .sort({ name: 1 });

    res.json({
      success: true,
      students,
      total: students.length
    });

  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch students'
    });
  }
});

// Get available seats (for registration)
router.get('/available-seats', auth, async (req, res) => {
  try {
    // Get all occupied seat numbers
    const occupiedSeats = await User.find({ 
      role: 'student', 
      seatNumber: { $ne: null } 
    })
    .distinct('seatNumber');

    // Total seats (1-70)
    const totalSeats = 70;
    const allSeats = Array.from({ length: totalSeats }, (_, i) => i + 1);
    
    // Calculate available seats
    const availableSeats = allSeats.filter(seat => !occupiedSeats.includes(seat));

    res.json({
      success: true,
      availableSeats,
      occupiedSeats,
      totalSeats,
      availableCount: availableSeats.length,
      occupiedCount: occupiedSeats.length
    });

  } catch (error) {
    console.error('Get available seats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available seats'
    });
  }
});

// Get single student details (admin only)
router.get('/:id', auth, adminAuth, async (req, res) => {
  try {
    const student = await User.findById(req.params.id)
      .select('-password');

    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.json({
      success: true,
      student
    });

  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch student'
    });
  }
});

module.exports = router;