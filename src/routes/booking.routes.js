const express = require('express');
const router = express.Router();
const {
  createBooking,
  getMyBookings,
  cancelBooking,
  getRoomBookings
} = require('../controllers/booking.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/', protect, createBooking); 
router.get('/my-bookings', protect, getMyBookings);
router.put('/:id/cancel', protect, cancelBooking);
router.get('/room/:roomId', protect, getRoomBookings);

module.exports = router;