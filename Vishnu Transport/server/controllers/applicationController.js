const { db, COLLECTIONS, docToObj, snapToArr, generateApplicationNumber, now, increment } = require('../config/firebase');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Enrich an application document with denormalised college, route and boarding-point names.
 * Firestore doesn't do joins; we do lightweight parallel fetches.
 */
const enrichApp = async (app) => {
  const [collegeDoc, routeDoc, bpDoc] = await Promise.all([
    app.collegeId ? db.collection(COLLECTIONS.COLLEGES).doc(app.collegeId).get() : Promise.resolve(null),
    app.routeId   ? db.collection(COLLECTIONS.ROUTES).doc(app.routeId).get()     : Promise.resolve(null),
    app.boardingPointId ? db.collection(COLLECTIONS.BOARDING_POINTS).doc(app.boardingPointId).get() : Promise.resolve(null),
  ]);
  return {
    ...app,
    college:      collegeDoc?.exists  ? { _id: collegeDoc.id,  name: collegeDoc.data().name,  code: collegeDoc.data().code }  : null,
    route:        routeDoc?.exists    ? { _id: routeDoc.id,    routeName: routeDoc.data().routeName, routeNumber: routeDoc.data().routeNumber, fare: routeDoc.data().fare, busNumber: routeDoc.data().busNumber } : null,
    boardingPoint: bpDoc?.exists      ? { _id: bpDoc.id,       pointName: bpDoc.data().pointName, pickupTime: bpDoc.data().pickupTime } : null,
  };
};

// ─── Student ──────────────────────────────────────────────────────────────────

// POST /api/applications
const submitApplication = async (req, res) => {
  try {
    const studentId = req.user.uid;

    // Block duplicate active applications
    const existing = await db.collection(COLLECTIONS.APPLICATIONS)
      .where('studentId', '==', studentId)
      .where('isActive', '==', true)
      .get();

    const blocked = existing.docs.find((d) =>
      !['cancelled', 'accounts_rejected', 'coordinator_rejected'].includes(d.data().status)
    );
    if (blocked) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active application. Please wait for it to be processed.',
        applicationId: blocked.id,
      });
    }

    // Validate route + seat availability
    const routeRef = db.collection(COLLECTIONS.ROUTES).doc(req.body.routeId);
    const routeDoc = await routeRef.get();
    if (!routeDoc.exists) return res.status(404).json({ success: false, message: 'Route not found' });
    if (routeDoc.data().availableSeats <= 0) {
      return res.status(400).json({ success: false, message: 'No seats available on this route' });
    }

    const appNumber = await generateApplicationNumber();
    const academicYear = (() => {
      const y = new Date().getFullYear();
      return new Date().getMonth() >= 5 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
    })();

    // Parse nested address fields sent as flat form-data keys (address.street etc.)
    const address = {
      street: req.body['address.street'] || '',
      city:   req.body['address.city']   || '',
      state:  req.body['address.state']  || '',
      pincode: req.body['address.pincode'] || '',
    };

    const emergencyContact = {
      name:     req.body['emergencyContact.name']     || '',
      phone:    req.body['emergencyContact.phone']    || '',
      relation: req.body['emergencyContact.relation'] || '',
    };

    const appData = {
      applicationNumber: appNumber,
      studentId,
      studentName: req.user.name,

      // Step 1
      registrationType: req.body.registrationType || 'student',
      collegeId:  req.body.collegeId  || req.body.college,
      branch:     req.body.branch,
      year:       req.body.year,

      // Step 2
      routeId:        req.body.routeId || req.body.route,
      boardingPointId: req.body.boardingPointId || req.body.boardingPoint,
      fare: routeDoc.data().fare,

      // Step 3
      registrationNumber: req.body.registrationNumber,
      aadhaarNumber: req.body.aadhaarNumber || '',
      fullName:  req.body.fullName,
      gender:    req.body.gender,
      bloodGroup: req.body.bloodGroup || '',
      dateOfBirth: req.body.dateOfBirth || '',
      studentEmail: req.body.studentEmail || '',
      address,

      // Step 4
      parentName:  req.body.parentName,
      parentPhone: req.body.parentPhone,
      studentPhone: req.body.studentPhone,
      emergencyContact,

      // Step 5 — receipt uploaded to Cloudinary by middleware
      receiptUrl:      req.cloudinaryResult?.url      || '',
      receiptPublicId: req.cloudinaryResult?.publicId || '',
      receiptFileName: req.file?.originalname         || '',
      paymentMode:     req.body.paymentMode || 'UPI',
      transactionId:   req.body.transactionId || '',

      // Status
      status: 'pending',
      coordinatorVerification: null,
      accountsVerification: null,
      seatNumber: '',
      seatAllottedAt: null,
      academicYear,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };

    const appRef = await db.collection(COLLECTIONS.APPLICATIONS).add(appData);

    // Create corresponding payment record
    await db.collection(COLLECTIONS.PAYMENTS).add({
      applicationId: appRef.id,
      studentId,
      amount: routeDoc.data().fare,
      paymentMode: req.body.paymentMode || 'UPI',
      transactionId: req.body.transactionId || '',
      receiptUrl: appData.receiptUrl,
      status: 'pending',
      routeId: appData.routeId,
      collegeId: appData.collegeId,
      academicYear,
      createdAt: now(),
      updatedAt: now(),
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully! Pending verification.',
      data: { _id: appRef.id, ...appData },
    });
  } catch (error) {
    console.error('submitApplication error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/applications/my
const getMyApplications = async (req, res) => {
  try {
    const snap = await db.collection(COLLECTIONS.APPLICATIONS)
      .where('studentId', '==', req.user.uid)
      .where('isActive', '==', true)
      .orderBy('createdAt', 'desc')
      .get();

    const apps = await Promise.all(snapToArr(snap).map(enrichApp));
    res.json({ success: true, count: apps.length, data: apps });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin ────────────────────────────────────────────────────────────────────

// GET /api/applications
const getAllApplications = async (req, res) => {
  try {
    const { status, collegeId, routeId, boardingPointId, page = 1, limit = 20 } = req.query;

    let query = db.collection(COLLECTIONS.APPLICATIONS).where('isActive', '==', true);
    if (status)         query = query.where('status', '==', status);
    if (collegeId)      query = query.where('collegeId', '==', collegeId);
    if (routeId)        query = query.where('routeId', '==', routeId);
    if (boardingPointId) query = query.where('boardingPointId', '==', boardingPointId);

    query = query.orderBy('createdAt', 'desc');

    const snap = await query.get();
    let apps = snapToArr(snap);

    // Client-side text search (Firestore has no full-text)
    if (req.query.search) {
      const s = req.query.search.toLowerCase();
      apps = apps.filter((a) =>
        a.fullName?.toLowerCase().includes(s) ||
        a.registrationNumber?.toLowerCase().includes(s) ||
        a.applicationNumber?.toLowerCase().includes(s) ||
        a.studentPhone?.includes(s)
      );
    }

    const total = apps.length;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paged = apps.slice(start, start + parseInt(limit));

    const enriched = await Promise.all(paged.map(enrichApp));

    res.json({
      success: true,
      count: enriched.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: enriched,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/applications/:id
const getApplication = async (req, res) => {
  try {
    const doc = await db.collection(COLLECTIONS.APPLICATIONS).doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Application not found' });

    const app = docToObj(doc);

    // Students can only view their own
    if (req.user.role === 'student' && app.studentId !== req.user.uid) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const enriched = await enrichApp(app);

    // Also fetch college payment details for student view
    if (app.collegeId) {
      const colDoc = await db.collection(COLLECTIONS.COLLEGES).doc(app.collegeId).get();
      if (colDoc.exists) {
        enriched.college = { _id: colDoc.id, ...colDoc.data() };
      }
    }

    res.json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/applications/:id/coordinator-verify
const coordinatorVerify = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const ref = db.collection(COLLECTIONS.APPLICATIONS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Application not found' });
    if (doc.data().status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Application is not in pending state' });
    }

    await ref.update({
      status: status === 'approved' ? 'coordinator_approved' : 'coordinator_rejected',
      coordinatorVerification: {
        verifiedBy: req.user.uid,
        verifiedByName: req.user.name,
        verifiedAt: new Date().toISOString(),
        status,
        remarks: remarks || '',
      },
      updatedAt: now(),
    });

    res.json({ success: true, message: `Application ${status} by coordinator` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/applications/:id/accounts-verify
const accountsVerify = async (req, res) => {
  try {
    const { status, remarks } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const ref = db.collection(COLLECTIONS.APPLICATIONS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Application not found' });
    if (doc.data().status !== 'coordinator_approved') {
      return res.status(400).json({ success: false, message: 'Application must be coordinator-approved first' });
    }

    const updates = {
      accountsVerification: {
        verifiedBy: req.user.uid,
        verifiedByName: req.user.name,
        verifiedAt: new Date().toISOString(),
        status,
        remarks: remarks || '',
      },
      updatedAt: now(),
    };

    if (status === 'approved') {
      // Allot seat
      const routeId = doc.data().routeId;
      const routeRef = db.collection(COLLECTIONS.ROUTES).doc(routeId);

      await db.runTransaction(async (tx) => {
        const routeDoc = await tx.get(routeRef);
        if (!routeDoc.exists || routeDoc.data().availableSeats <= 0) {
          throw new Error('No seats available on this route');
        }
        const seatNum = routeDoc.data().totalSeats - routeDoc.data().availableSeats + 1;
        const seatNumber = `${routeDoc.data().routeNumber}-S${String(seatNum).padStart(3, '0')}`;

        tx.update(routeRef, { availableSeats: increment(-1) });
        tx.update(ref, {
          ...updates,
          status: 'seat_allotted',
          seatNumber,
          seatAllottedAt: new Date().toISOString(),
        });
      });

      // Update payment
      const paySnap = await db.collection(COLLECTIONS.PAYMENTS)
        .where('applicationId', '==', req.params.id)
        .limit(1)
        .get();
      if (!paySnap.empty) {
        await paySnap.docs[0].ref.update({
          status: 'verified',
          verifiedBy: req.user.uid,
          verifiedAt: new Date().toISOString(),
          updatedAt: now(),
        });
      }

      res.json({ success: true, message: 'Payment verified and seat allotted' });
    } else {
      await ref.update({ ...updates, status: 'accounts_rejected' });

      const paySnap = await db.collection(COLLECTIONS.PAYMENTS)
        .where('applicationId', '==', req.params.id)
        .limit(1)
        .get();
      if (!paySnap.empty) {
        await paySnap.docs[0].ref.update({
          status: 'rejected',
          verifiedBy: req.user.uid,
          verifiedAt: new Date().toISOString(),
          remarks,
          updatedAt: now(),
        });
      }
      res.json({ success: true, message: 'Payment rejected' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/applications/stats
const getStats = async (req, res) => {
  try {
    let query = db.collection(COLLECTIONS.APPLICATIONS).where('isActive', '==', true);
    if (req.query.collegeId) query = query.where('collegeId', '==', req.query.collegeId);
    if (req.query.routeId)   query = query.where('routeId',   '==', req.query.routeId);

    const snap = await query.get();
    const apps = snapToArr(snap);

    const counts = apps.reduce((acc, a) => {
      acc.total++;
      if (a.status === 'pending')               acc.pending++;
      if (a.status === 'coordinator_approved')  acc.coordinatorApproved++;
      if (a.status === 'seat_allotted')         acc.seatAllotted++;
      if (['coordinator_rejected', 'accounts_rejected'].includes(a.status)) acc.rejected++;
      return acc;
    }, { total: 0, pending: 0, coordinatorApproved: 0, seatAllotted: 0, rejected: 0 });

    // Revenue from verified payments
    const paySnap = await db.collection(COLLECTIONS.PAYMENTS).where('status', '==', 'verified').get();
    const totalRevenue = paySnap.docs.reduce((sum, d) => sum + (d.data().amount || 0), 0);

    // Route seat stats
    const routeSnap = await db.collection(COLLECTIONS.ROUTES).where('isActive', '==', true).get();
    const routeStats = snapToArr(routeSnap).map((r) => ({
      _id: r._id,
      routeName: r.routeName,
      routeNumber: r.routeNumber,
      totalSeats: r.totalSeats,
      availableSeats: r.availableSeats,
      fare: r.fare,
    }));

    res.json({
      success: true,
      data: { applications: counts, totalRevenue, routeStats },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitApplication, getMyApplications, getAllApplications,
  getApplication, coordinatorVerify, accountsVerify, getStats,
};
