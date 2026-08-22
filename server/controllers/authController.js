/* ==========================================================================
   DAYFLOW HRMS - Authentication & Password Controller
   Strict Email Format & Password Verification
   ========================================================================== */

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { logAuditEvent } from '../middleware/auth.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dayflow_super_secret_jwt_key_2026_production_grade';

// Email Regex Validator
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 1. Login Endpoint with Strict Email & Password Checking
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email address and password are required.' 
      });
    }

    const cleanEmail = email.toString().trim().toLowerCase();

    // Verify valid email syntax format
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid email address format (e.g. user@dayflow.com).'
      });
    }

    // Lookup user in database
    const user = db.prepare(`SELECT * FROM users WHERE LOWER(email) = ?`).get(cleanEmail);
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email address or password. Account not found.' 
      });
    }

    // Verify password hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        error: 'Invalid email address or password. Incorrect password.' 
      });
    }

    // Get linked employee record
    const employee = db.prepare(`
      SELECT e.*, d.name as department_name 
      FROM employees e 
      LEFT JOIN departments d ON e.department_id = d.id 
      WHERE e.user_id = ?
    `).get(user.id);

    if (employee && employee.employment_status !== 'Active') {
      return res.status(403).json({
        success: false,
        error: 'Account deactivated. Please contact HR Administration.'
      });
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
      employeeId: employee ? employee.id : null,
      emp_id: employee ? employee.emp_id : null
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '24h' });

    logAuditEvent(user.id, user.email, 'LOGIN', 'USER', user.id, { role: user.role });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        employee
      }
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, error: 'Internal server login error.' });
  }
}

// 2. Get Current Authenticated User Profile
export async function getCurrentUser(req, res) {
  try {
    const user = db.prepare(`SELECT id, email, role, created_at FROM users WHERE id = ?`).get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User account not found.' });
    }

    const employee = db.prepare(`
      SELECT e.*, d.name as department_name 
      FROM employees e 
      LEFT JOIN departments d ON e.department_id = d.id 
      WHERE e.user_id = ?
    `).get(user.id);

    return res.status(200).json({
      success: true,
      user: {
        ...user,
        employee
      }
    });
  } catch (err) {
    console.error('Error fetching current user:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve session user.' });
  }
}

// 3. Change Password Endpoint
export async function changePassword(req, res) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, error: 'Current password and new password are required.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, error: 'New password must be at least 8 characters long.' });
    }

    const user = db.prepare(`SELECT * FROM users WHERE id = ?`).get(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User account not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect.' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(newHash, user.id);

    logAuditEvent(user.id, user.email, 'CHANGE_PASSWORD', 'USER', user.id);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    console.error('Change password error:', err);
    return res.status(500).json({ success: false, error: 'Failed to change password.' });
  }
}
