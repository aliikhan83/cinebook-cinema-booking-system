const express = require('express');
const {
  getMyBookings,
  getAllBookings,
  createBooking,
  updateBooking,
  cancelBooking
} = require('../controllers/bookingController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/my', requireAuth, getMyBookings);
router.get('/', requireAuth, requireAdmin, getAllBookings);
router.post('/', requireAuth, createBooking);
router.put('/:id', requireAuth, updateBooking);
router.delete('/:id', requireAuth, cancelBooking);

module.exports = router;
