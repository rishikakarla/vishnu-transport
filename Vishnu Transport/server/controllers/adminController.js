const { auth, db, COLLECTIONS, docToObj, snapToArr, now } = require('../config/firebase');

// ─── User Management (Super Admin) ────────────────────────────────────────────

// GET /api/admin/users
const getUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;

    let query = db.collection(COLLECTIONS.USERS);
    if (role) query = query.where('role', '==', role);

    const snap = await query.orderBy('createdAt', 'desc').get();
    let users = snapToArr(snap);

    if (search) {
      const s = search.toLowerCase();
      users = users.filter((u) =>
        u.name?.toLowerCase().includes(s) ||
        u.email?.toLowerCase().includes(s)
      );
    }

    const total = users.length;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paged = users.slice(start, start + parseInt(limit));

    res.json({ success: true, count: paged.length, total, data: paged });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/users — create any role user
const createUser = async (req, res) => {
  try {
    const { name, email, password, role, phone, assignedRouteId, assignedCollegeId } = req.body;

    // Create Firebase Auth account
    const firebaseUser = await auth.createUser({
      email,
      password,
      displayName: name,
    });

    const profile = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone?.trim() || '',
      role,
      assignedRouteId:   assignedRouteId   || null,
      assignedCollegeId: assignedCollegeId || null,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };

    // Save Firestore profile
    await db.collection(COLLECTIONS.USERS).doc(firebaseUser.uid).set(profile);

    // Set custom claims for role
    await auth.setCustomUserClaims(firebaseUser.uid, { role });

    res.status(201).json({
      success: true,
      message: `${role} user created successfully`,
      data: { _id: firebaseUser.uid, ...profile },
    });
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      return res.status(400).json({ success: false, message: 'Email already registered in Firebase Auth' });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/users/:id
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role, isActive, assignedRouteId, assignedCollegeId } = req.body;

    const updates = { updatedAt: now() };
    if (name  !== undefined) updates.name  = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();
    if (role  !== undefined) updates.role  = role;
    if (isActive !== undefined) updates.isActive = isActive;
    if (assignedRouteId   !== undefined) updates.assignedRouteId   = assignedRouteId   || null;
    if (assignedCollegeId !== undefined) updates.assignedCollegeId = assignedCollegeId || null;

    await db.collection(COLLECTIONS.USERS).doc(id).update(updates);

    // Sync role change to custom claims
    if (role) await auth.setCustomUserClaims(id, { role });

    // Sync name to Firebase Auth
    if (name) await auth.updateUser(id, { displayName: name.trim() });

    res.json({ success: true, message: 'User updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/users/:id/toggle-status
const toggleUserStatus = async (req, res) => {
  try {
    const ref = db.collection(COLLECTIONS.USERS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ success: false, message: 'User not found' });

    const newStatus = !doc.data().isActive;
    await ref.update({ isActive: newStatus, updatedAt: now() });

    // Disable/enable in Firebase Auth
    await auth.updateUser(req.params.id, { disabled: !newStatus });

    res.json({
      success: true,
      message: `User ${newStatus ? 'activated' : 'deactivated'} successfully`,
      isActive: newStatus,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/stats  (Super Admin system-wide)
const getSystemStats = async (_req, res) => {
  try {
    const [userSnap, collegeSnap, routeSnap, appSnap, paySnap] = await Promise.all([
      db.collection(COLLECTIONS.USERS).where('role', '==', 'student').where('isActive', '==', true).get(),
      db.collection(COLLECTIONS.COLLEGES).where('isActive', '==', true).get(),
      db.collection(COLLECTIONS.ROUTES).where('isActive', '==', true).get(),
      db.collection(COLLECTIONS.APPLICATIONS).where('isActive', '==', true).get(),
      db.collection(COLLECTIONS.PAYMENTS).where('status', '==', 'verified').get(),
    ]);

    const apps = snapToArr(appSnap);
    const totalRevenue = paySnap.docs.reduce((s, d) => s + (d.data().amount || 0), 0);

    // Monthly trend — group by year+month
    const trendMap = {};
    apps.forEach((a) => {
      if (!a.createdAt) return;
      const d = a.createdAt.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      trendMap[key] = (trendMap[key] || 0) + 1;
    });
    const monthlyTrend = Object.entries(trendMap).map(([k, count]) => {
      const [year, month] = k.split('-');
      return { _id: { year: Number(year), month: Number(month) }, count };
    }).sort((a, b) => a._id.year - b._id.year || a._id.month - b._id.month).slice(-6);

    // Revenue by college
    const revenueMap = {};
    paySnap.docs.forEach((d) => {
      const cid = d.data().collegeId;
      if (!cid) return;
      revenueMap[cid] = (revenueMap[cid] || 0) + (d.data().amount || 0);
    });
    const colleges = snapToArr(collegeSnap);
    const revenueByCollege = Object.entries(revenueMap).map(([cid, total]) => {
      const col = colleges.find((c) => c._id === cid);
      return { collegeName: col?.name || 'Unknown', total, count: paySnap.docs.filter((d) => d.data().collegeId === cid).length };
    });

    res.json({
      success: true,
      data: {
        totalStudents:      userSnap.size,
        totalColleges:      collegeSnap.size,
        totalRoutes:        routeSnap.size,
        totalApplications:  appSnap.size,
        pendingApplications: apps.filter((a) => a.status === 'pending').length,
        seatAllotted:        apps.filter((a) => a.status === 'seat_allotted').length,
        totalRevenue,
        revenueByCollege,
        monthlyTrend,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/incharge/students  (Bus Incharge view)
const getInchargeStudents = async (req, res) => {
  try {
    const assignedRouteId = req.user.assignedRouteId;
    if (!assignedRouteId) {
      return res.status(400).json({ success: false, message: 'No route assigned to your account' });
    }

    let query = db.collection(COLLECTIONS.APPLICATIONS)
      .where('routeId', '==', assignedRouteId)
      .where('isActive', '==', true);

    if (req.query.boardingPointId) query = query.where('boardingPointId', '==', req.query.boardingPointId);
    if (req.query.status)          query = query.where('status', '==', req.query.status);

    const snap = await query.orderBy('fullName').get();
    let students = snapToArr(snap);

    if (req.query.search) {
      const s = req.query.search.toLowerCase();
      students = students.filter((a) =>
        a.fullName?.toLowerCase().includes(s) ||
        a.registrationNumber?.toLowerCase().includes(s) ||
        a.studentPhone?.includes(s)
      );
    }

    // Fetch boarding point names
    const bpIds = [...new Set(students.map((s) => s.boardingPointId).filter(Boolean))];
    const bpDocs = await Promise.all(bpIds.map((id) => db.collection(COLLECTIONS.BOARDING_POINTS).doc(id).get()));
    const bpMap = Object.fromEntries(bpDocs.map((d) => [d.id, d.exists ? d.data() : {}]));

    students = students.map((s) => ({
      ...s,
      boardingPoint: s.boardingPointId ? { _id: s.boardingPointId, ...bpMap[s.boardingPointId] } : null,
    }));

    const routeDoc = await db.collection(COLLECTIONS.ROUTES).doc(assignedRouteId).get();
    const route = routeDoc.exists ? docToObj(routeDoc) : null;

    res.json({ success: true, count: students.length, route, data: students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getUsers, createUser, updateUser, toggleUserStatus, getSystemStats, getInchargeStudents };
