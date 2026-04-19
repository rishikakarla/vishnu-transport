const express = require('express');
const router = express.Router();
const {
  submitApplication, getMyApplications, getAllApplications,
  getApplication, coordinatorVerify, accountsVerify, getStats,
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { upload, uploadToCloudinary, handleUploadError } = require('../middleware/upload');

// Stats — must be before /:id to avoid param collision
router.get('/stats', protect, authorize('coordinator', 'accounts', 'incharge', 'superadmin'), getStats);

// Student
router.get('/my', protect, authorize('student'), getMyApplications);
router.post(
  '/',
  protect,
  authorize('student'),
  upload.single('receipt'),
  handleUploadError,
  uploadToCloudinary('receipt'),
  submitApplication,
);

// Admin
router.get('/', protect, authorize('coordinator', 'accounts', 'incharge', 'superadmin'), getAllApplications);
router.get('/:id', protect, getApplication);
router.put('/:id/coordinator-verify', protect, authorize('coordinator', 'superadmin'), coordinatorVerify);
router.put('/:id/accounts-verify',    protect, authorize('accounts',     'superadmin'), accountsVerify);

module.exports = router;
