const multer = require('multer');
const { uploadBuffer } = require('../config/cloudinary');

// Use memory storage — buffers are piped straight to Cloudinary
const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only images (JPEG, PNG, WEBP) and PDF files are allowed'), false);
  }
};

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5 MB

const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE } });

// ─── Cloudinary folder mapping ────────────────────────────────────────────────
const FOLDER_MAP = {
  receipt: 'vishnu-transport/receipts',
  qrCode:  'vishnu-transport/qrcodes',
  default: 'vishnu-transport/misc',
};

/**
 * After multer stores the file in memory, upload it to Cloudinary.
 * Attaches `req.cloudinaryResult` with { url, publicId }.
 */
const uploadToCloudinary = (fieldName) => async (req, res, next) => {
  if (!req.file) return next();

  try {
    const folder = FOLDER_MAP[fieldName] || FOLDER_MAP.default;
    const resourceType = req.file.mimetype === 'application/pdf' ? 'raw' : 'image';

    const result = await uploadBuffer(req.file.buffer, {
      folder,
      resource_type: resourceType,
      // For images, apply light optimization
      ...(resourceType === 'image' && {
        quality: 'auto:good',
        fetch_format: 'auto',
      }),
    });

    req.cloudinaryResult = {
      url: result.secure_url,
      publicId: result.public_id,
      resourceType: result.resource_type,
      format: result.format,
      bytes: result.bytes,
    };

    next();
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    res.status(500).json({ success: false, message: 'File upload failed. Please try again.' });
  }
};

// Multer error handler middleware
const handleUploadError = (err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'File too large. Maximum size is 5 MB.' });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
};

module.exports = { upload, uploadToCloudinary, handleUploadError };
