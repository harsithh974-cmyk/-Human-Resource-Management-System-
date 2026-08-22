/* ==========================================================================
   STAFFSPHERE HRMS - Express REST API Server
   Tagline: Every workday, perfectly aligned.
   ========================================================================== */

import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import apiRoutes from './routes/api.js';
import { seedDatabase } from './seed.js';
import { db } from './db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Auto Seed on Startup if database is empty
try {
  const userCount = db.prepare(`SELECT COUNT(*) as cnt FROM users`).get();
  if (!userCount || userCount.cnt === 0) {
    console.log('🔄 Initializing empty database with seed data...');
    await seedDatabase();
  }
} catch (e) {
  console.log('🔄 Seeding database on server start...');
  await seedDatabase().catch(console.error);
}

// Middleware - Increased JSON payload limit for Browser Local File Uploads
app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// REST API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    app: 'STAFFSPHERE — Human Resource Management System',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 STAFFSPHERE HRMS Backend Server running on port ${PORT}`);
  console.log(`📡 REST API Endpoint: http://localhost:${PORT}/api`);
  console.log(`=======================================================`);
});
