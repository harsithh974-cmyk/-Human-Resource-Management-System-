/* ==========================================================================
   DAYFLOW HRMS - Authentication & RBAC Security Middleware
   ========================================================================== */

import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dayflow_super_secret_jwt_key_2026_production_grade';

// 1. Authenticate Token Middleware (Supports Header & Query String Token)
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  let token = authHeader && authHeader.split(' ')[1];

  // Fallback to query parameter token for CSV downloads
  if (!token && req.query && req.query.token) {
    token = req.query.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required. Please login.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decodedUser) => {
    if (err) {
      return res.status(403).json({ success: false, error: 'Invalid or expired session token.' });
    }
    req.user = decodedUser;
    next();
  });
}

// 2. Strict Role-Based Access Control (RBAC) Middleware
export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Authentication required.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        error: `Forbidden. Role '${req.user.role}' is not authorized to access this resource.` 
      });
    }

    next();
  };
}

// 3. Audit Logger Utility
export function logAuditEvent(userId, userEmail, action, entity, entityId = null, metadata = null) {
  try {
    const id = `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const metaStr = typeof metadata === 'object' ? JSON.stringify(metadata) : metadata;
    db.prepare(`
      INSERT INTO audit_logs (id, user_id, user_email, action, entity, entity_id, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, userId, userEmail, action, entity, entityId, metaStr);
  } catch (err) {
    console.error('Audit Log Error:', err);
  }
}
