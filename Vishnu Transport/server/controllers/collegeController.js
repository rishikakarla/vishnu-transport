const { db, COLLECTIONS, docToObj, snapToArr, now } = require('../config/firebase');
const { deleteAsset } = require('../config/cloudinary');

// @desc    Get all active colleges (public — for dropdown)
// @route   GET /api/colleges
const getColleges = async (_req, res) => {
  try {
    const snap = await db.collection(COLLECTIONS.COLLEGES)
      .where('isActive', '==', true)
      .get();

    const colleges = snapToArr(snap)
      .map(({ qrCodeUrl, bankDetails, ...pub }) => pub)
      .sort((a, b) => a.name.localeCompare(b.name));
    res.json({ success: true, count: colleges.length, data: colleges });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get one college
// @route   GET /api/colleges/:id
const getCollege = async (req, res) => {
  try {
    const doc = await db.collection(COLLECTIONS.COLLEGES).doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'College not found' });
    res.json({ success: true, data: docToObj(doc) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get payment details (QR + bank) for a college
// @route   GET /api/colleges/:id/payment-details
const getCollegePaymentDetails = async (req, res) => {
  try {
    const doc = await db.collection(COLLECTIONS.COLLEGES).doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'College not found' });

    const { name, qrCodeUrl, bankDetails } = doc.data();
    res.json({ success: true, data: { _id: doc.id, name, qrCodeUrl, bankDetails } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create college
// @route   POST /api/colleges
const createCollege = async (req, res) => {
  try {
    const { name, code, address, phone, email, bankDetails } = req.body;

    // Check uniqueness
    const existing = await db.collection(COLLECTIONS.COLLEGES)
      .where('code', '==', code?.toUpperCase())
      .limit(1)
      .get();
    if (!existing.empty) {
      return res.status(400).json({ success: false, message: 'College code already exists' });
    }

    const data = {
      name: name?.trim(),
      code: code?.toUpperCase()?.trim(),
      address: address?.trim() || '',
      phone: phone?.trim() || '',
      email: email?.toLowerCase()?.trim() || '',
      qrCodeUrl: '',
      qrPublicId: '',
      bankDetails: bankDetails || {
        bankName: '', accountNumber: '', ifscCode: '', accountHolderName: '', upiId: '',
      },
      isActive: true,
      createdBy: req.user.uid,
      createdAt: now(),
      updatedAt: now(),
    };

    const ref = await db.collection(COLLECTIONS.COLLEGES).add(data);
    res.status(201).json({ success: true, message: 'College created successfully', data: { _id: ref.id, ...data } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update college
// @route   PUT /api/colleges/:id
const updateCollege = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.COLLEGES).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'College not found' });

    const { name, address, phone, email, bankDetails } = req.body;
    const updates = { updatedAt: now() };
    if (name)        updates.name = name.trim();
    if (address !== undefined) updates.address = address.trim();
    if (phone !== undefined)   updates.phone = phone.trim();
    if (email !== undefined)   updates.email = email.toLowerCase().trim();
    if (bankDetails)  updates.bankDetails = bankDetails;

    await ref.update(updates);
    res.json({ success: true, message: 'College updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Upload QR code to Cloudinary and save URL
// @route   PUT /api/colleges/:id/qr-code
const uploadQRCode = async (req, res) => {
  try {
    if (!req.cloudinaryResult) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const ref = db.collection(COLLECTIONS.COLLEGES).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'College not found' });

    // Delete old QR if exists
    const oldPublicId = doc.data().qrPublicId;
    if (oldPublicId) {
      await deleteAsset(oldPublicId).catch(() => {}); // non-blocking
    }

    await ref.update({
      qrCodeUrl: req.cloudinaryResult.url,
      qrPublicId: req.cloudinaryResult.publicId,
      updatedAt: now(),
    });

    res.json({ success: true, message: 'QR code uploaded successfully', qrCodeUrl: req.cloudinaryResult.url });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Soft-delete college
// @route   DELETE /api/colleges/:id
const deleteCollege = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.COLLEGES).doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ success: false, message: 'College not found' });
    await ref.update({ isActive: false, updatedAt: now() });
    res.json({ success: true, message: 'College deactivated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getColleges, getCollege, getCollegePaymentDetails, createCollege, updateCollege, uploadQRCode, deleteCollege };
