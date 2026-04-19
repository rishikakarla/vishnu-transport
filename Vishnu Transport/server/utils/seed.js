/**
 * Firestore seed script.
 * Run: node utils/seed.js
 *
 * Creates demo users in Firebase Auth + Firestore, colleges, routes and boarding points.
 * Requires a valid .env with FIREBASE_* credentials.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { auth, db, COLLECTIONS, now } = require('../config/firebase');

const DEMO_USERS = [
  { name: 'Super Admin',      email: 'superadmin@vishnutransport.com', password: 'Admin@1234',   role: 'superadmin'  },
  { name: 'Bus Coordinator',  email: 'coordinator@vishnutransport.com', password: 'Coord@1234', role: 'coordinator' },
  { name: 'Accounts Manager', email: 'accounts@vishnutransport.com',   password: 'Accts@1234',  role: 'accounts'    },
  { name: 'Bus Incharge',     email: 'incharge@vishnutransport.com',   password: 'Inch@1234',   role: 'incharge'    },
  { name: 'Test Student',     email: 'student@vishnutransport.com',    password: 'Student@1234', role: 'student'     },
];

const seed = async () => {
  console.log('🌱  Starting Firestore seed…\n');

  // ── 1. Colleges ────────────────────────────────────────────────────────────
  const collegeData = [
    {
      name: 'Vishnu Institute of Technology',
      code: 'VIT',
      address: 'Bhimavaram, Andhra Pradesh',
      phone: '08816-220011',
      email: 'info@vishnu.ac.in',
      qrCodeUrl: '',
      qrPublicId: '',
      bankDetails: {
        bankName: 'State Bank of India',
        accountNumber: '12345678901234',
        ifscCode: 'SBIN0001234',
        accountHolderName: 'Vishnu Institute of Technology',
        upiId: 'vishnu@sbi',
      },
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      name: 'Vishnu College of Engineering',
      code: 'VCE',
      address: 'Bhimavaram, Andhra Pradesh',
      phone: '08816-220022',
      email: 'info@vcoe.ac.in',
      qrCodeUrl: '',
      qrPublicId: '',
      bankDetails: {
        bankName: 'State Bank of India',
        accountNumber: '98765432109876',
        ifscCode: 'SBIN0005678',
        accountHolderName: 'Vishnu College of Engineering',
        upiId: 'vcoe@sbi',
      },
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    },
  ];

  const collegeRefs = [];
  for (const c of collegeData) {
    const ref = await db.collection(COLLECTIONS.COLLEGES).add(c);
    collegeRefs.push(ref);
    console.log(`  ✅ College: ${c.name} (${ref.id})`);
  }

  // ── 2. Routes ───────────────────────────────────────────────────────────────
  const routesData = [
    {
      routeName: 'Bhimavaram – Eluru',
      routeNumber: 'R001',
      collegeId: collegeRefs[0].id,
      totalSeats: 40,
      availableSeats: 40,
      fare: 2500,
      fareType: 'monthly',
      busNumber: 'AP37A1234',
      driverName: 'Raju Kumar',
      driverPhone: '9876543210',
      startTime: '07:30 AM',
      endTime: '04:30 PM',
      assignedInchargeId: null,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      routeName: 'Tadepalligudem – Bhimavaram',
      routeNumber: 'R002',
      collegeId: collegeRefs[0].id,
      totalSeats: 50,
      availableSeats: 50,
      fare: 1800,
      fareType: 'monthly',
      busNumber: 'AP37B5678',
      driverName: 'Suresh Reddy',
      driverPhone: '9876543211',
      startTime: '07:00 AM',
      endTime: '05:00 PM',
      assignedInchargeId: null,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      routeName: 'Narsapur – Bhimavaram',
      routeNumber: 'R003',
      collegeId: collegeRefs[1].id,
      totalSeats: 45,
      availableSeats: 45,
      fare: 2000,
      fareType: 'monthly',
      busNumber: 'AP37C9012',
      driverName: 'Venkat Rao',
      driverPhone: '9876543212',
      startTime: '07:15 AM',
      endTime: '04:45 PM',
      assignedInchargeId: null,
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    },
  ];

  const routeRefs = [];
  for (const r of routesData) {
    const ref = await db.collection(COLLECTIONS.ROUTES).add(r);
    routeRefs.push(ref);
    console.log(`  ✅ Route: ${r.routeName} (${ref.id})`);
  }

  // ── 3. Boarding points ──────────────────────────────────────────────────────
  const STOP_TEMPLATES = [
    { pointName: 'Starting Point',  sequenceOrder: 1, pickupTime: '07:30 AM', landmark: '' },
    { pointName: 'Main Bus Stand',  sequenceOrder: 2, pickupTime: '07:45 AM', landmark: 'Near Old Bus Stand' },
    { pointName: 'Market Junction', sequenceOrder: 3, pickupTime: '08:00 AM', landmark: 'Near Vegetable Market' },
    { pointName: 'College Gate',    sequenceOrder: 4, pickupTime: '08:30 AM', landmark: 'Main College Entrance' },
  ];

  for (const routeRef of routeRefs) {
    for (const t of STOP_TEMPLATES) {
      await db.collection(COLLECTIONS.BOARDING_POINTS).add({
        ...t,
        routeId: routeRef.id,
        dropTime: '',
        isActive: true,
        createdAt: now(),
        updatedAt: now(),
      });
    }
  }
  console.log(`  ✅ Boarding points: ${routeRefs.length * STOP_TEMPLATES.length} created`);

  // ── 4. Firebase Auth users + Firestore profiles ─────────────────────────────
  console.log('\n  Creating demo users…');
  for (const u of DEMO_USERS) {
    let uid;
    try {
      // Try to create; if already exists get existing UID
      const fbUser = await auth.createUser({
        email: u.email,
        password: u.password,
        displayName: u.name,
      });
      uid = fbUser.uid;
    } catch (err) {
      if (err.code === 'auth/email-already-exists') {
        const existing = await auth.getUserByEmail(u.email);
        uid = existing.uid;
        console.log(`    ⚠️  ${u.email} already exists — reusing UID ${uid}`);
      } else {
        throw err;
      }
    }

    // Extra fields for incharge
    const extra = {};
    if (u.role === 'incharge') extra.assignedRouteId = routeRefs[0].id;
    if (u.role === 'coordinator') extra.assignedCollegeId = collegeRefs[0].id;

    await db.collection(COLLECTIONS.USERS).doc(uid).set({
      name: u.name,
      email: u.email,
      phone: '',
      role: u.role,
      isActive: true,
      ...extra,
      createdAt: now(),
      updatedAt: now(),
    });

    await auth.setCustomUserClaims(uid, { role: u.role });

    // Update incharge route assignment
    if (u.role === 'incharge') {
      await db.collection(COLLECTIONS.ROUTES).doc(routeRefs[0].id).update({
        assignedInchargeId: uid,
      });
    }

    console.log(`    ✅ ${u.role.padEnd(12)} ${u.email}`);
  }

  console.log('\n🎉  Seed complete!\n');
  console.log('Demo login credentials:');
  DEMO_USERS.forEach((u) => console.log(`  ${u.role.padEnd(14)} ${u.email}  /  ${u.password}`));
  console.log('\n⚠️  Users must sign in once to refresh their ID token after custom claims are set.');

  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
