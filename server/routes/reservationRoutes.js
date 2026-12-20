const express = require('express');
const {
  getBookedSlots,
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservationStatus,
} = require('../controllers/reservationController');
const { protect, managerOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/slots', getBookedSlots);
router.post('/', protect, createReservation);
router.get('/my', protect, getMyReservations);
router.get('/', protect, managerOnly, getAllReservations);
router.patch('/:id', protect, updateReservationStatus);

module.exports = router;
