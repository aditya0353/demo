const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  notice: {
    type: String,
    required: [true, 'Notice message is required'],
    trim: true,
    maxlength: [500, 'Notice cannot exceed 500 characters']
  },
  sendType: {
    type: String,
    enum: ['all', 'specific'],
    required: true,
    default: 'all'
  },
  recipients: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student'
  }],
  sentBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sentAt: {
    type: Date,
    default: Date.now
  },
  readBy: [{
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for faster queries
noticeSchema.index({ sentAt: -1 });
noticeSchema.index({ recipients: 1 });
noticeSchema.index({ sendType: 1 });

module.exports = mongoose.model('Notice', noticeSchema);