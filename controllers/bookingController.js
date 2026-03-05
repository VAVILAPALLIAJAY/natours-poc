const Booking = require('../models/bookingModel');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

exports.createBooking = catchAsync(async (req, res) => {
  const booking = await Booking.create({
    tour: req.body.tour,
    user: req.user.id,
    price: req.body.price,
    participants: req.body.participants,
    startDate: req.body.startDate,
  });
  res.status(201).json({
    status: 'success',
    data: { booking },
  });
});

exports.getMyBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id }).populate('tour');
  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: { bookings },
  });
});

exports.getAllBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find().populate('tour user');
  res.status(200).json({
    status: 'success',
    results: bookings.length,
    data: { bookings },
  });
});

exports.getBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findById(req.params.id).populate('tour user');
  if (!booking) return next(new AppError('Booking not found', 404));
  res.status(200).json({
    status: 'success',
    data: { booking },
  });
});

exports.updateBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!booking) return next(new AppError('Booking not found', 404));
  res.status(200).json({
    status: 'success',
    data: { booking },
  });
});

exports.deleteBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return next(new AppError('Booking not found', 404));
  res.status(204).json({
    status: 'success',
    data: null,
  });
});
