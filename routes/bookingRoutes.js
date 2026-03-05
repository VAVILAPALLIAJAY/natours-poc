const express = require('express');
const authController = require('../controllers/authController');
const bookingController = require('../controllers/bookingController');

const router = express.Router();

router.use(authController.protect);

router.post('/', bookingController.createBooking);
router.get('/my-bookings', bookingController.getMyBookings);

router.use(authController.restrictTo('admin'));
router.get('/', bookingController.getAllBookings);
router.get('/:id', bookingController.getBooking);
router.patch('/:id', bookingController.updateBooking);
router.delete('/:id', bookingController.deleteBooking);

module.exports = router;
