const express = require('express');
const router = express.Router();
const {
  getBoardingPoints, createBoardingPoint, updateBoardingPoint, deleteBoardingPoint,
} = require('../controllers/routeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getBoardingPoints);
router.post('/', protect, authorize('coordinator', 'superadmin'), createBoardingPoint);
router.put('/:id', protect, authorize('coordinator', 'superadmin'), updateBoardingPoint);
router.delete('/:id', protect, authorize('superadmin'), deleteBoardingPoint);

module.exports = router;
