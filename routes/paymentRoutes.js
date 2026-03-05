const express = require('express');
const authController = require('../controllers/authController');
const paymentController = require('../controllers/paymentController');

const router = express.Router();

router.use(authController.protect);
router.post('/mock', paymentController.createMockPayment);
router.get('/my', paymentController.getMyPayments);

router.use(authController.restrictTo('admin'));
router.get('/', paymentController.getAllPayments);
router.get('/:id', paymentController.getPayment);

module.exports = router;
