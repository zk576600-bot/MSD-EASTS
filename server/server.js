require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const { getTables } = require('./controllers/reservationController');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
  })
);
app.use(express.json());

// Ensure MongoDB is connected before API handlers execute (required for serverless platforms like Vercel).
async function ensureDb(req, res, next) {
  try {
    await connectDB({ exitOnError: false });
    next();
  } catch (err) {
    next(err);
  }
}

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api/auth', ensureDb, authRoutes);
app.use('/api/menu', ensureDb, menuRoutes);
app.get('/api/tables', ensureDb, getTables);
app.use('/api/orders', ensureDb, orderRoutes);
app.use('/api/reservations', ensureDb, reservationRoutes);

// 404 handler for unknown URLs
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Central JSON error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB({ exitOnError: true }).then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

module.exports = app;
