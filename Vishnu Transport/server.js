require('dotenv').config();
const express   = require('express');
const cors      = require('cors');
const helmet    = require('helmet');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
const path      = require('path');

const isProd        = process.env.NODE_ENV === 'production';
const FRONTEND_DIST = path.join(__dirname, 'dist');

// ─── Initialize Firebase Admin (must run before any route imports) ────────────
require('./server/config/firebase');

const app = express();

// ─── Security ────────────────────────────────────────────────────────────────
if (!isProd) {
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }));
}

app.use(helmet({ contentSecurityPolicy: isProd ? undefined : false }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many auth attempts, please try again later.' },
});

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logger ──────────────────────────────────────────────────────────────────
if (!isProd) app.use(morgan('dev'));

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth',            authLimiter, require('./server/routes/auth'));
app.use('/api/colleges',        require('./server/routes/colleges'));
app.use('/api/routes',          require('./server/routes/busRoutes'));
app.use('/api/boarding-points', require('./server/routes/boardingPoints'));
app.use('/api/applications',    require('./server/routes/applications'));
app.use('/api/admin',           require('./server/routes/admin'));
app.use('/api/payments',        require('./server/routes/payments'));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Vishnu Transport API is running', timestamp: new Date() });
});

// ─── Serve React frontend (production) ───────────────────────────────────────
if (isProd) {
  app.use(express.static(FRONTEND_DIST));
  app.get('*', (_req, res) =>
    res.sendFile(path.join(FRONTEND_DIST, 'index.html'))
  );
} else {
  app.use((req, res) =>
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
  );
}

// ─── Global error handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(!isProd && { stack: err.stack }),
  });
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀  Server running on port ${PORT} [${isProd ? 'production' : 'development'}]`);
  console.log(`🔥  Firebase project : ${process.env.FIREBASE_PROJECT_ID}`);
  console.log(`☁️   Cloudinary cloud : ${process.env.CLOUDINARY_CLOUD_NAME}`);
  if (isProd) console.log(`🌐  Serving frontend from ${FRONTEND_DIST}`);
});
