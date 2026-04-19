const express = require('express');
const router = express.Router();
const { getRoutes, getRoute, createRoute, updateRoute, deleteRoute } = require('../controllers/routeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/', getRoutes);
router.get('/:id', protect, getRoute);
router.post('/', protect, authorize('coordinator', 'superadmin'), createRoute);
router.put('/:id', protect, authorize('coordinator', 'superadmin'), updateRoute);
router.delete('/:id', protect, authorize('superadmin'), deleteRoute);

module.exports = router;
