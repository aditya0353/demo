const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    trim: true
  },
  seatNumber: {
    type: Number,
    min: 1,
    max: 70
  },
  plan: {
    type: String,
    enum: ['6hr', '12hr', '24hr'],
    default: null
  },
  planHours: {
    type: Number,
    default: 0
  },
  fees: {
    type: Number,
    default: 0
  },
  subscriptionStart: {
    type: Date
  },
  subscriptionEnd: {
    type: Date
  },
  isActive: {
    type: Boolean,
    default: true
  },
  otp: {
    type: String
  },
  otpExpiry: {
    type: Date
  }
}, {
  timestamps: true
});

// Calculate days remaining
studentSchema.virtual('daysRemaining').get(function() {
  if (!this.subscriptionEnd) return 0;
  const today = new Date();
  const end = new Date(this.subscriptionEnd);
  const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
});

module.exports = mongoose.model('Student', studentSchema);