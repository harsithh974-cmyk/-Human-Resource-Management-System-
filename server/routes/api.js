/* ==========================================================================
   DAYFLOW HRMS - Express REST API Router
   Routes for Auth, Employees, Attendance, Leaves, Payroll, Reports & Audit
   ========================================================================== */

import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import * as authCtrl from '../controllers/authController.js';
import * as empCtrl from '../controllers/employeeController.js';
import * as attCtrl from '../controllers/attendanceController.js';
import * as leaveCtrl from '../controllers/leaveController.js';
import * as payCtrl from '../controllers/payrollController.js';
import * as repCtrl from '../controllers/reportController.js';
import { db } from '../db.js';

const router = express.Router();

// 1. Authentication Routes
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', authenticateToken, authCtrl.getCurrentUser);
router.post('/auth/change-password', authenticateToken, authCtrl.changePassword);

// 2. Employee Management Routes
router.get('/employees', authenticateToken, requireRole(['ADMIN']), empCtrl.getAllEmployees);
router.get('/employees/:id', authenticateToken, empCtrl.getEmployeeById);
router.post('/employees', authenticateToken, requireRole(['ADMIN']), empCtrl.createEmployee);
router.put('/employees/:id', authenticateToken, empCtrl.updateEmployee);
router.delete('/employees/:id', authenticateToken, requireRole(['ADMIN']), empCtrl.deleteEmployee);

// 3. Attendance Routes
router.post('/attendance/check-in', authenticateToken, attCtrl.checkIn);
router.post('/attendance/check-out', authenticateToken, attCtrl.checkOut);
router.get('/attendance/my', authenticateToken, attCtrl.getMyAttendance);
router.get('/attendance/all', authenticateToken, requireRole(['ADMIN']), attCtrl.getAllAttendance);

// 4. Leave Management Routes
router.post('/leaves', authenticateToken, leaveCtrl.applyLeave);
router.get('/leaves/my', authenticateToken, leaveCtrl.getMyLeaves);
router.get('/leaves/all', authenticateToken, requireRole(['ADMIN']), leaveCtrl.getAllLeaves);
router.put('/leaves/:id/approve', authenticateToken, requireRole(['ADMIN']), leaveCtrl.approveLeave);
router.put('/leaves/:id/reject', authenticateToken, requireRole(['ADMIN']), leaveCtrl.rejectLeave);

// 5. Payroll Routes
router.get('/payroll/my', authenticateToken, payCtrl.getMyPayroll);
router.get('/payroll/all', authenticateToken, requireRole(['ADMIN']), payCtrl.getAllPayroll);
router.post('/payroll', authenticateToken, requireRole(['ADMIN']), payCtrl.createPayroll);

// 6. Reports & Analytics Routes
router.get('/reports/analytics', authenticateToken, repCtrl.getAnalytics);
router.get('/reports/export-csv', authenticateToken, requireRole(['ADMIN']), repCtrl.exportCsvReport);

// 7. Security Audit Logs Route (Admin Only)
router.get('/audit-logs', authenticateToken, requireRole(['ADMIN']), (req, res) => {
  try {
    const logs = db.prepare(`SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100`).all();
    res.status(200).json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch audit logs.' });
  }
});

export default router;
