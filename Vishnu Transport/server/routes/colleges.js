const express = require('express');
const router = express.Router();
const {
  getColleges, getCollege, getCollegePaymentDetails,
  createCollege, updateCollege, uploadQRCode, deleteCollege,
} = require('../controllers/collegeController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const { upload, uploadToCloudinary, handleUploadError } = require('../middleware/upload');

router.get('/', getColleges);
router.get('/:id', protect, getCollege);
router.get('/:id/payment-details', protect, getCollegePaymentDetails);

router.post('/', protect, authorize('coordinator', 'superadmin'), createCollege);
router.put('/:id', protect, authorize('coordinator', 'superadmin'), updateCollege);
router.put(
  '/:id/qr-code',
  protect,
  authorize('coordinator', 'superadmin'),
  upload.single('qrCode'),
  handleUploadError,
  uploadToCloudinary('qrCode'),
  uploadQRCode,
);
router.delete('/:id', protect, authorize('superadmin'), deleteCollege);

module.exports = router;
