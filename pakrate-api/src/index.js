const express = require('express');
const cors = require('cors');
const path = require('path');
const http = require('http');
require('dotenv').config();

const { initializeWebSocket } = require('./lib/websocket');

const authRoutes = require('./routes/auth');
const appRoutes = require('./routes/apps');
const userRoutes = require('./routes/users');
const paymentRoutes = require('./routes/payments');
const aiRoutes = require('./routes/ai');
const adminRoutes = require('./routes/admin');

const { errorHandler } = require('./middleware/errorHandler');
const { authenticateToken, requireAdmin } = require('./middleware/auth');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3001;

// Initialize WebSocket
initializeWebSocket(server);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve deployed apps statically
app.use('/deploys', express.static(path.join(__dirname, '../deploys')));

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    features: {
      websocket: true,
      database: process.env.DATABASE_URL ? 'connected' : 'mock',
      openai: process.env.OPENAI_API_KEY ? 'configured' : 'demo',
      stripe: process.env.STRIPE_SECRET_KEY ? 'configured' : 'demo'
    }
  });
});

// Public routes
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);

// Protected routes
app.use('/api/apps', authenticateToken, appRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/ai', authenticateToken, aiRoutes);

// Admin routes
app.use('/api/admin', authenticateToken, requireAdmin, adminRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

server.listen(PORT, () => {
  console.log(`🚀 Pakrate API server running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔌 WebSocket server enabled`);
});

module.exports = { app, server };
