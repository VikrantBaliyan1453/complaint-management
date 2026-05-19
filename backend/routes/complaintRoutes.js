const express = require('express');
const router = express.Router();
const {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  searchByLocation
} = require('../controllers/complaintController');
const { protect, adminOnly } = require('../middleware/auth');

// Search route MUST be before /:id
router.get('/search', searchByLocation);

router.get('/', getAllComplaints);
router.post('/', protect, addComplaint);
router.get('/:id', getComplaintById);
router.put('/:id', protect, updateComplaint);
router.delete('/:id', protect, deleteComplaint);

module.exports = router;