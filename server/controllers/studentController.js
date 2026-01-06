const express = require('express');
const router = express.Router();
const {
  getAllStudents,
  getAvailableSeats,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

// Get all registered students
router.get('/all', getAllStudents);

// Get available seats for a plan/timeSlot
router.get('/available-seats', getAvailableSeats);

// Get student by ID
router.get('/:id', getStudentById);

// Update student
router.put('/:id', updateStudent);

// Delete student
router.delete('/:id', deleteStudent);

module.exports = router;