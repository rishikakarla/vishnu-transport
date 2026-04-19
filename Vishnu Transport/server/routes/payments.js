const express = require('express');
const router = express.Router();
const { db, COLLECTIONS, snapToArr } = require('../config/firebase');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

// GET /api/payments
router.get('/', protect, authorize('accounts', 'superadmin'), async (req, res) => {
  try {
    const { status, collegeId, routeId, page = 1, limit = 20 } = req.query;

    let query = db.collection(COLLECTIONS.PAYMENTS);
    if (status)   query = query.where('status',   '==', status);
    if (collegeId) query = query.where('collegeId', '==', collegeId);
    if (routeId)   query = query.where('routeId',   '==', routeId);

    const snap = await query.orderBy('createdAt', 'desc').get();
    const all  = snapToArr(snap);

    const total = all.length;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const paged = all.slice(start, start + parseInt(limit));

    res.json({ success: true, count: paged.length, total, data: paged });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/payments/revenue
router.get('/revenue', protect, authorize('accounts', 'superadmin'), async (_req, res) => {
  try {
    const snap = await db.collection(COLLECTIONS.PAYMENTS).where('status', '==', 'verified').get();
    const payments = snapToArr(snap);

    // Group by route
    const routeMap = {};
    payments.forEach((p) => {
      const id = p.routeId || 'unknown';
      if (!routeMap[id]) routeMap[id] = { total: 0, count: 0, routeId: id };
      routeMap[id].total += p.amount || 0;
      routeMap[id].count += 1;
    });

    // Fetch route names
    const routeIds = Object.keys(routeMap).filter((id) => id !== 'unknown');
    const routeDocs = await Promise.all(routeIds.map((id) => db.collection(COLLECTIONS.ROUTES).doc(id).get()));
    routeDocs.forEach((d) => {
      if (d.exists && routeMap[d.id]) {
        routeMap[d.id].routeName   = d.data().routeName;
        routeMap[d.id].routeNumber = d.data().routeNumber;
      }
    });

    const revenueByRoute  = Object.values(routeMap).sort((a, b) => b.total - a.total);
    const totalRevenue     = payments.reduce((s, p) => s + (p.amount || 0), 0);

    res.json({ success: true, data: { revenueByRoute, totalRevenue } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
