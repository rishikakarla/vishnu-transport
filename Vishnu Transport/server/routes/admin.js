const express = require('express');
const router = express.Router();
const {
  getUsers, createUser, updateUser, toggleUserStatus,
  getSystemStats, getInchargeStudents,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.get('/users',                  protect, authorize('superadmin'), getUsers);
router.post('/users',                 protect, authorize('superadmin'), createUser);
router.put('/users/:id',              protect, authorize('superadmin'), updateUser);
router.put('/users/:id/toggle-status', protect, authorize('superadmin'), toggleUserStatus);
router.get('/stats',                  protect, authorize('superadmin'), getSystemStats);
router.get('/incharge/students',      protect, authorize('incharge', 'superadmin'), getInchargeStudents);

module.exports = router;
