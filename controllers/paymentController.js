const Payment = require('../models/paymentModel');
const catchAsync = require('../utils/catchAsync');
const { sendEmail } = require('../utils/email');
const AppError = require('../utils/AppError');

exports.createMockPayment = catchAsync(async (req, res) => {
  const { amount, currency, reference } = req.body;
  const payment = await Payment.create({
    user: req.user.id,
    amount,
    currency: currency || 'USD',
    status: 'succeeded',
    reference,
  });

  if (process.env.EMAIL_HOST) {
    const text = `Payment received: ${payment.amount} ${payment.currency}. Ref: ${payment.reference || payment.id}`;
    const html = `<p>Payment received: <strong>${payment.amount} ${payment.currency}</strong>.</p><p>Ref: ${payment.reference || payment.id}</p>`;
    try {
      await sendEmail({
        to: req.user.email,
        subject: 'Payment received',
        text,
        html,
      });
    } catch (err) {
      console.error('Payment email failed:', err.message);
    }
  }

  res.status(201).json({
    status: 'success',
    data: { payment },
  });
});

exports.getMyPayments = catchAsync(async (req, res) => {
  const payments = await Payment.find({ user: req.user.id });
  res.status(200).json({
    status: 'success',
    results: payments.length,
    data: { payments },
  });
});

exports.getAllPayments = catchAsync(async (req, res) => {
  const payments = await Payment.find().populate('user');
  res.status(200).json({
    status: 'success',
    results: payments.length,
    data: { payments },
  });
});

exports.getPayment = catchAsync(async (req, res, next) => {
  const payment = await Payment.findById(req.params.id).populate('user');
  if (!payment) return next(new AppError('Payment not found', 404));
  res.status(200).json({
    status: 'success',
    data: { payment },
  });
});
