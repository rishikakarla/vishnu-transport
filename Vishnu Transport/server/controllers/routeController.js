const { db, COLLECTIONS, docToObj, snapToArr, now } = require('../config/firebase');

// ─── Routes ───────────────────────────────────────────────────────────────────

// GET /api/routes?collegeId=
const getRoutes = async (req, res) => {
  try {
    let query = db.collection(COLLECTIONS.ROUTES).where('isActive', '==', true);
    if (req.query.collegeId) query = query.where('collegeId', '==', req.query.collegeId);

    const snap = await query.get();
    const data = snapToArr(snap).sort((a, b) => a.routeName.localeCompare(b.routeName));
    res.json({ success: true, count: data.length, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/routes/:id
const getRoute = async (req, res) => {
  try {
    const doc = await db.collection(COLLECTIONS.ROUTES).doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'Route not found' });
    res.json({ success: true, data: docToObj(doc) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/routes
const createRoute = async (req, res) => {
  try {
    const {
      routeName, routeNumber, collegeId, totalSeats, fare, fareType,
      busNumber, driverName, driverPhone, startTime, endTime, description,
    } = req.body;

    const data = {
      routeName: routeName?.trim(),
      routeNumber: routeNumber?.toUpperCase()?.trim(),
      collegeId,
      totalSeats: Number(totalSeats),
      availableSeats: Number(totalSeats),
      fare: Number(fare),
      fareType: fareType || 'monthly',
      busNumber: busNumber?.toUpperCase()?.trim() || '',
      driverName: driverName?.trim() || '',
      driverPhone: driverPhone?.trim() || '',
      startTime: startTime?.trim() || '',
      endTime: endTime?.trim() || '',
      description: description?.trim() || '',
      assignedInchargeId: null,
      isActive: true,
      createdBy: req.user.uid,
      createdAt: now(),
      updatedAt: now(),
    };

    const ref = await db.collection(COLLECTIONS.ROUTES).add(data);
    res.status(201).json({ success: true, message: 'Route created successfully', data: { _id: ref.id, ...data } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/routes/:id
const updateRoute = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.ROUTES).doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ success: false, message: 'Route not found' });

    const allowed = ['routeName', 'routeNumber', 'fare', 'fareType', 'busNumber',
                     'driverName', 'driverPhone', 'startTime', 'endTime', 'description',
                     'totalSeats', 'assignedInchargeId'];
    const updates = { updatedAt: now() };
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    await ref.update(updates);
    res.json({ success: true, message: 'Route updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/routes/:id  (soft delete)
const deleteRoute = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.ROUTES).doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ success: false, message: 'Route not found' });
    await ref.update({ isActive: false, updatedAt: now() });
    res.json({ success: true, message: 'Route deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Boarding Points ──────────────────────────────────────────────────────────

// GET /api/boarding-points?routeId=
const getBoardingPoints = async (req, res) => {
  try {
    let query = db.collection(COLLECTIONS.BOARDING_POINTS).where('isActive', '==', true);
    if (req.query.routeId) query = query.where('routeId', '==', req.query.routeId);

    const snap = await query.orderBy('sequenceOrder').get();
    res.json({ success: true, count: snap.size, data: snapToArr(snap) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/boarding-points
const createBoardingPoint = async (req, res) => {
  try {
    const { pointName, routeId, landmark, pickupTime, dropTime, sequenceOrder } = req.body;
    const data = {
      pointName: pointName?.trim(),
      routeId,
      landmark: landmark?.trim() || '',
      pickupTime: pickupTime?.trim() || '',
      dropTime: dropTime?.trim() || '',
      sequenceOrder: Number(sequenceOrder) || 0,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };
    const ref = await db.collection(COLLECTIONS.BOARDING_POINTS).add(data);
    res.status(201).json({ success: true, message: 'Boarding point created', data: { _id: ref.id, ...data } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/boarding-points/:id
const updateBoardingPoint = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.BOARDING_POINTS).doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ success: false, message: 'Boarding point not found' });

    const allowed = ['pointName', 'landmark', 'pickupTime', 'dropTime', 'sequenceOrder'];
    const updates = { updatedAt: now() };
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    await ref.update(updates);
    res.json({ success: true, message: 'Boarding point updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/boarding-points/:id
const deleteBoardingPoint = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.BOARDING_POINTS).doc(req.params.id);
    if (!(await ref.get()).exists) return res.status(404).json({ success: false, message: 'Boarding point not found' });
    await ref.update({ isActive: false, updatedAt: now() });
    res.json({ success: true, message: 'Boarding point deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getRoutes, getRoute, createRoute, updateRoute, deleteRoute,
  getBoardingPoints, createBoardingPoint, updateBoardingPoint, deleteBoardingPoint,
};
