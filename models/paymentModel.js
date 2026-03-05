const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    status: {
      type: String,
      enum: ['succeeded', 'failed'],
      default: 'succeeded',
    },
    reference: String,
    tour: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tour',
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
