const express = require('express');
const viewController = require('../controllers/viewController');
const AppError = require('../utils/AppError');
const User = require('../models/userModel');

const router = express.Router();

router.use(async (req, res, next) => {
  try {
    if (!req.session.userId) return next();
    const user = await User.findById(req.session.userId);
    if (user) res.locals.user = user;
    next();
  } catch (err) {
    next(err);
  }
});

const protectView = async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.redirect('/login');
    }
    const user = await User.findById(req.session.userId);
    if (!user) return next(new AppError('User not found', 401));
    req.user = user;
    res.locals.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

const restrictViewTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.redirect('/dashboard');
    }
    next();
  };
};

router.get('/', (req, res) => {
  res.status(200).render('index', {
    title: 'Natours API',
    message: 'Welcome to the Natours API',
  });
});

router.get('/login', viewController.renderLogin);
router.get('/signup', viewController.renderSignup);
router.get('/contact', viewController.renderContact);

router.post('/login', viewController.login);
router.post('/signup', viewController.signup);
router.post('/logout', viewController.logout);

router.get('/dashboard', protectView, viewController.renderDashboard);
router.get('/my-bookings', protectView, viewController.renderMyBookings);
router.get('/bookings/new', protectView, viewController.renderCreateBooking);
router.post('/bookings', protectView, viewController.createBookingSSR);
router.get('/my-tours', protectView, viewController.renderMyTours);
router.get('/my-bookings/:id/edit', protectView, viewController.renderMyBookingForm);
router.get('/my-bookings/:id/pay', protectView, viewController.renderBookingPayment);
router.post('/my-bookings/:id', protectView, viewController.updateMyBooking);
router.post('/my-bookings/:id/pay', protectView, viewController.processBookingPayment);
router.post('/my-bookings/:id/cancel', protectView, viewController.cancelMyBooking);
router.get(
  '/admin',
  protectView,
  restrictViewTo('admin'),
  viewController.renderAdminDashboard
);
router.get(
  '/admin/users',
  protectView,
  restrictViewTo('admin'),
  viewController.renderAdminUsers
);
router.get(
  '/admin/bookings',
  protectView,
  restrictViewTo('admin'),
  viewController.renderAdminBookings
);
router.get(
  '/admin/payments',
  protectView,
  restrictViewTo('admin'),
  viewController.renderAdminPayments
);
router.get('/my-payments', protectView, viewController.renderMyPayments);
router.get('/tours', protectView, viewController.renderToursList);
router.get('/tours/new', protectView, viewController.renderTourForm);
router.get('/tours/:id', protectView, viewController.renderTourDetails);
router.get('/tours/:id/pay', protectView, viewController.renderPayment);
router.post('/tours/:id/pay', protectView, viewController.processPayment);
router.get('/tours/:id/edit', protectView, viewController.renderTourForm);
router.post(
  '/tours',
  protectView,
  viewController.uploadTourImages,
  viewController.createTour
);
router.post(
  '/tours/:id',
  protectView,
  viewController.uploadTourImages,
  viewController.updateTour
);
router.post('/tours/:id/delete', protectView, viewController.deleteTour);

module.exports = router;
