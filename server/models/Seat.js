const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
  seatNumber: {
    type: Number,
    required: true,
    unique: true,
    min: 1,
    max: 70
  },
  isOccupied: {
    type: Boolean,
    default: false
  },
  currentStudent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    default: null
  },
  plan: {
    type: String,
    enum: ['6hr', '12hr', '24hr'],
    default: null
  },
  subscriptionEnd: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Seat', seatSchema);