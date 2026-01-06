const mongoose = require('mongoose');

const librarySettingsSchema = new mongoose.Schema({
  libraryName: {
    type: String,
    default: 'Genius Library'
  },
  ownerName: {
    type: String,
    default: 'Aditya'
  },
  phone: {
    type: String
  },
  email: {
    type: String
  },
  address: {
    type: String
  },
  paymentQRCode: {
    type: String, // Store QR code image URL or base64
    default: null
  },
  upiId: {
    type: String, // e.g., aditya@paytm
    default: null
  },
  totalSeats: {
    type: Number,
    default: 70
  },
  pricing: {
    sixHour: { type: Number, default: 200 },
    twelveHour: { type: Number, default: 350 },
    twentyFourHour: { type: Number, default: 500 }
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('LibrarySetting', librarySettingsSchema);