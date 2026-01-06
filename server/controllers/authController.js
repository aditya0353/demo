const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET || 'your-secret-key', {
    expiresIn: '30d',
  });
};

// @desc Register new student (Admin only)
// @route POST /api/auth/register
// @access Admin
exports.registerStudent = async (req, res) => {
  try {
    const { name, phone, seatNumber, plan, timeSlot, subscriptionStart, subscriptionEnd } = req.body;

    // Check if student already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'Student with this phone number already exists' 
      });
    }

    // Create new student with default password GL@1234
    const student = await User.create({
      name,
      phone,
      password: 'GL@1234', // Default password - will be hashed automatically
      role: 'student',
      seatNumber,
      plan,
      timeSlot: plan === '24hrs' ? null : timeSlot, // No timeSlot for 24hrs plan
      subscriptionStart,
      subscriptionEnd,
      paymentStatus: 'verified', // Auto-verified when admin registers
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      student: {
        id: student._id,
        name: student.name,
        phone: student.phone,
        seatNumber: student.seatNumber,
        plan: student.plan,
        timeSlot: student.timeSlot,
      },
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during registration' 
    });
  }
};

// @desc Student login with phone and password
// @route POST /api/auth/student/login
// @access Public
exports.loginStudent = async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Validate input
    if (!phone || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide phone number and password' 
      });
    }

    // Find student by phone
    const student = await User.findOne({ phone, role: 'student' });
    
    if (!student) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid phone number or password' 
      });
    }

    // Check if student is active
    if (!student.isActive) {
      return res.status(401).json({ 
        success: false, 
        message: 'Your account has been deactivated. Please contact admin.' 
      });
    }

    // Compare password
    const isPasswordMatch = await student.comparePassword(password);
    
    if (!isPasswordMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid phone number or password' 
      });
    }

    // Generate token
    const token = generateToken(student._id, student.role);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: student._id,
        name: student.name,
        phone: student.phone,
        role: student.role,
        seatNumber: student.seatNumber,
        plan: student.plan,
        timeSlot: student.timeSlot,
        subscriptionStart: student.subscriptionStart,
        subscriptionEnd: student.subscriptionEnd,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
};

// @desc Admin login
// @route POST /api/auth/admin/login
// @access Public
exports.loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide username and password' 
      });
    }

    // Find admin
    const admin = await Admin.findOne({ username });
    
    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Compare password (assuming Admin model has comparePassword method)
    const isPasswordMatch = await admin.comparePassword(password);
    
    if (!isPasswordMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Generate token
    const token = generateToken(admin._id, 'admin');

    res.json({
      success: true,
      message: 'Admin login successful',
      token,
      user: {
        id: admin._id,
        username: admin.username,
        role: 'admin',
      },
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
};