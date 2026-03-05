const User = require('../models/userModel');
const Tour = require('../models/tourModel');
const Booking = require('../models/bookingModel');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const multer = require('multer');
const { sendWelcomeEmail, sendEmail } = require('../utils/email');

const setUserSession = (req, user) => {
  req.session.userId = user.id;
  req.session.role = user.role;
  req.session.name = user.name;
  req.session.email = user.email;
};

const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/img/tours');
  },
  filename: (req, file, cb) => {
    const ext = file.mimetype.split('/')[1];
    cb(null, `tour-${Date.now()}-${file.fieldname}.${ext}`);
  },
});

const multerFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new AppError('Please upload only images', 400), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploadTourImages = upload.fields([
  { name: 'imageCover', maxCount: 1 },
  { name: 'images', maxCount: 3 },
]);

exports.renderLogin = (req, res) => {
  res.status(200).render('login', { title: 'Login' });
};

exports.renderSignup = (req, res) => {
  res.status(200).render('signup', { title: 'Sign Up' });
};

exports.renderContact = (req, res) => {
  res.status(200).render('contact', { title: 'Contact' });
};

exports.renderDashboard = catchAsync(async (req, res) => {
  const tours = await Tour.find();
  res.status(200).render('dashboard', {
    title: 'Dashboard',
    tours,
    user: req.user,
  });
});

exports.renderMyBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id }).populate('tour paymentId');
  res.status(200).render('myBookings', {
    title: 'My Bookings',
    bookings,
  });
});

exports.renderMyTours = catchAsync(async (req, res) => {
  const tours = await Tour.find({ createdBy: req.user.id });
  res.status(200).render('myTours', {
    title: 'My Tours',
    tours,
  });
});

exports.renderMyBookingForm = catchAsync(async (req, res, next) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).populate('tour');
  if (!booking) return next(new AppError('Booking not found', 404));
  res.status(200).render('myBookingForm', {
    title: 'Edit Booking',
    booking,
  });
});

exports.renderCreateBooking = catchAsync(async (req, res) => {
  const tours = await Tour.find();
  res.status(200).render('createBooking', {
    title: 'Create Booking',
    tours,
  });
});

exports.createBookingSSR = catchAsync(async (req, res) => {
  const { tour, participants, startDate, price } = req.body;
  await Booking.create({
    tour,
    user: req.user.id,
    participants,
    startDate,
    price,
    paid: false,
    status: 'booked',
  });
  res.redirect('/my-bookings');
});

exports.updateMyBooking = catchAsync(async (req, res, next) => {
  const updates = {
    participants: req.body.participants,
    startDate: req.body.startDate,
  };
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    updates,
    { new: true, runValidators: true }
  );
  if (!booking) return next(new AppError('Booking not found', 404));
  res.redirect('/my-bookings');
});

exports.cancelMyBooking = catchAsync(async (req, res, next) => {
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { status: 'cancelled' },
    { new: true }
  );
  if (!booking) return next(new AppError('Booking not found', 404));
  res.redirect('/my-bookings');
});

exports.renderBookingPayment = catchAsync(async (req, res, next) => {
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).populate('tour');
  if (!booking) return next(new AppError('Booking not found', 404));
  res.status(200).render('payment', {
    title: 'Payment',
    booking,
    tour: booking.tour,
  });
});

exports.renderToursList = catchAsync(async (req, res) => {
  const tours = await Tour.find();
  res.status(200).render('toursList', {
    title: 'Tours',
    tours,
  });
});

exports.renderAdminDashboard = catchAsync(async (req, res) => {
  const [totalTours, totalUsers, totalBookings] = await Promise.all([
    Tour.countDocuments(),
    User.countDocuments(),
    Booking.countDocuments(),
  ]);

  const recentTours = await Tour.find().sort({ createdAt: -1 }).limit(5);

  res.status(200).render('adminDashboard', {
    title: 'Admin Dashboard',
    stats: {
      totalTours,
      totalUsers,
      totalBookings,
    },
    recentTours,
  });
});

exports.renderAdminUsers = catchAsync(async (req, res) => {
  const users = await User.find();
  res.status(200).render('adminUsers', {
    title: 'Manage Users',
    users,
  });
});

exports.renderAdminBookings = catchAsync(async (req, res) => {
  const bookings = await Booking.find().populate('tour user');
  res.status(200).render('adminBookings', {
    title: 'Manage Bookings',
    bookings,
  });
});

exports.renderAdminPayments = catchAsync(async (req, res) => {
  const Payment = require('../models/paymentModel');
  const payments = await Payment.find().populate('user tour booking');
  res.status(200).render('adminPayments', {
    title: 'Manage Payments',
    payments,
  });
});

exports.renderMyPayments = catchAsync(async (req, res) => {
  const Payment = require('../models/paymentModel');
  const payments = await Payment.find({ user: req.user.id }).populate('tour booking');
  res.status(200).render('myPayments', {
    title: 'My Payments',
    payments,
  });
});

exports.renderTourDetails = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);
  if (!tour) return next(new AppError('Tour not found', 404));
  res.status(200).render('tourDetails', {
    title: tour.name,
    tour,
  });
});

exports.renderPayment = catchAsync(async (req, res, next) => {
  const tour = await Tour.findById(req.params.id);
  if (!tour) return next(new AppError('Tour not found', 404));
  res.status(200).render('payment', {
    title: 'Payment',
    tour,
  });
});

exports.processPayment = catchAsync(async (req, res, next) => {
  const Payment = require('../models/paymentModel');
  const tour = await Tour.findById(req.params.id);
  if (!tour) return next(new AppError('Tour not found', 404));

  const participants = Number(req.body.participants || 1);
  const startDate = req.body.startDate;
  const amount = Number(req.body.amount || tour.price * participants);

  const payment = await Payment.create({
    user: req.user.id,
    amount,
    currency: 'USD',
    status: 'succeeded',
    reference: `TOUR-${tour.id}-${Date.now()}`,
    tour: tour.id,
  });

  const booking = await Booking.create({
    tour: tour.id,
    user: req.user.id,
    price: amount,
    participants,
    startDate,
    paid: true,
    status: 'booked',
    paymentId: payment.id,
    paymentRef: payment.reference,
  });
  await Payment.findByIdAndUpdate(payment.id, { booking: booking.id });

  if (process.env.EMAIL_HOST) {
    const text = `Payment received for ${tour.name}. Amount: ${amount} USD. Ref: ${payment.reference}`;
    const html = `<p>Payment received for <strong>${tour.name}</strong>.</p><p>Amount: <strong>${amount} USD</strong></p><p>Ref: ${payment.reference}</p>`;
    try {
      await sendEmail({
        to: req.user.email,
        subject: 'Payment confirmation',
        text,
        html,
      });
    } catch (err) {
      console.error('Payment email failed:', err.message);
    }
  }

  res.redirect('/my-payments');
});

exports.processBookingPayment = catchAsync(async (req, res, next) => {
  const Payment = require('../models/paymentModel');
  const booking = await Booking.findOne({
    _id: req.params.id,
    user: req.user.id,
  }).populate('tour');
  if (!booking) return next(new AppError('Booking not found', 404));

  const amount = Number(req.body.amount || booking.price);
  const payment = await Payment.create({
    user: req.user.id,
    amount,
    currency: 'USD',
    status: 'succeeded',
    reference: `BOOK-${booking.id}-${Date.now()}`,
    tour: booking.tour ? booking.tour.id : undefined,
    booking: booking.id,
  });

  booking.paid = true;
  booking.paymentId = payment.id;
  booking.paymentRef = payment.reference;
  await booking.save();

  if (process.env.EMAIL_HOST) {
    const text = `Payment received for booking ${booking.id}. Amount: ${amount} USD. Ref: ${payment.reference}`;
    const html = `<p>Payment received for booking <strong>${booking.id}</strong>.</p><p>Amount: <strong>${amount} USD</strong></p><p>Ref: ${payment.reference}</p>`;
    try {
      await sendEmail({
        to: req.user.email,
        subject: 'Payment confirmation',
        text,
        html,
      });
    } catch (err) {
      console.error('Payment email failed:', err.message);
    }
  }

  res.redirect('/my-payments');
});

exports.renderTourForm = catchAsync(async (req, res, next) => {
  const tour = req.params.id ? await Tour.findById(req.params.id) : null;
  if (req.params.id && !tour) return next(new AppError('Tour not found', 404));
  res.status(200).render('tourForm', {
    title: tour ? 'Edit Tour' : 'Create Tour',
    tour,
  });
});

exports.signup = async (req, res) => {
  try {
    const { name, email, password, passwordConfirm } = req.body;
    const newUser = await User.create({ name, email, password, passwordConfirm });
    if (process.env.EMAIL_HOST) {
      try {
        await sendWelcomeEmail(newUser);
      } catch (err) {
        console.error('Welcome email failed:', err.message);
      }
    }
    setUserSession(req, newUser);
    res.redirect('/dashboard');
  } catch (err) {
    res.status(400).render('signup', {
      title: 'Sign Up',
      error: err.message,
      form: { name: req.body.name, email: req.body.email },
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).render('login', {
        title: 'Login',
        error: 'Email and password required',
        form: { email },
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.correctPassword(password))) {
      return res.status(401).render('login', {
        title: 'Login',
        error: 'Invalid email or password',
        form: { email },
      });
    }

    setUserSession(req, user);
    res.redirect('/dashboard');
  } catch (err) {
    res.status(400).render('login', {
      title: 'Login',
      error: err.message,
      form: { email: req.body.email },
    });
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
};

exports.createTour = async (req, res) => {
  try {
    const { name, price, duration, maxGroupSize, difficulty, summary } = req.body;
    const payload = {
      name,
      price,
      duration,
      maxGroupSize,
      difficulty,
      summary,
      createdBy: req.user.id,
    };
    if (req.files && req.files.imageCover && req.files.imageCover[0]) {
      payload.imageCover = req.files.imageCover[0].filename;
    }
    if (req.files && req.files.images && req.files.images.length) {
      payload.images = req.files.images.map((file) => file.filename);
    }
    await Tour.create(payload);
    res.redirect('/dashboard');
  } catch (err) {
    res.status(400).render('tourForm', {
      title: 'Create Tour',
      error: err.message,
      tour: req.body,
    });
  }
};

exports.updateTour = async (req, res, next) => {
  try {
    const updates = {
      name: req.body.name,
      price: req.body.price,
      duration: req.body.duration,
      maxGroupSize: req.body.maxGroupSize,
      difficulty: req.body.difficulty,
      summary: req.body.summary,
    };
    if (req.files && req.files.imageCover && req.files.imageCover[0]) {
      updates.imageCover = req.files.imageCover[0].filename;
    }
    if (req.files && req.files.images && req.files.images.length) {
      updates.images = req.files.images.map((file) => file.filename);
    }

    const tour = await Tour.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!tour) return next(new AppError('Tour not found', 404));
    res.redirect('/dashboard');
  } catch (err) {
    res.status(400).render('tourForm', {
      title: 'Edit Tour',
      error: err.message,
      tour: { ...req.body, id: req.params.id },
    });
  }
};

exports.deleteTour = catchAsync(async (req, res, next) => {
  const tour = await Tour.findByIdAndDelete(req.params.id);
  if (!tour) return next(new AppError('Tour not found', 404));
  res.redirect('/dashboard');
});
