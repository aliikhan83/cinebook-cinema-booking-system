const express = require('express');
const {
  getScreenings,
  getScreeningById,
  createScreening,
  updateScreening,
  deleteScreening
} = require('../controllers/screeningController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', getScreenings);
router.get('/:id', getScreeningById);
router.post('/', requireAuth, requireAdmin, createScreening);
router.put('/:id', requireAuth, requireAdmin, updateScreening);
router.delete('/:id', requireAuth, requireAdmin, deleteScreening);

module.exports = router;
