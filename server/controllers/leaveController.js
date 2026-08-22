/* ==========================================================================
   DAYFLOW HRMS - Leave Management Controller
   Apply Leave, Overlap Check, Leave Balances, and Approval Workflow
   ========================================================================== */

import { db } from '../db.js';
import { logAuditEvent } from '../middleware/auth.js';

// 1. Employee Apply for Leave
export async function applyLeave(req, res) {
  try {
    const { type, startDate, endDate, reason } = req.body;
    const userId = req.user.id;

    if (!type || !startDate || !endDate || !reason) {
      return res.status(400).json({ success: false, error: 'Leave type, start date, end date, and reason are required.' });
    }

    const employee = db.prepare(`SELECT id, user_id, full_name FROM employees WHERE user_id = ?`).get(userId);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee profile not found.' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
      return res.status(400).json({ success: false, error: 'Invalid leave date range. Start date must be before or equal to end date.' });
    }

    const diffDays = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) + 1;

    // Prevent overlapping pending/approved leave requests
    const overlap = db.prepare(`
      SELECT * FROM leave_requests 
      WHERE employee_id = ? 
      AND status IN ('PENDING', 'APPROVED')
      AND ((start_date <= ? AND end_date >= ?) OR (start_date <= ? AND end_date >= ?))
    `).get(employee.id, startDate, startDate, endDate, endDate);

    if (overlap) {
      return res.status(409).json({ 
        success: false, 
        error: `Overlapping leave request detected with Request ${overlap.id} (${overlap.start_date} to ${overlap.end_date}).` 
      });
    }

    // Check Leave Balance
    const balance = db.prepare(`SELECT * FROM leave_balances WHERE employee_id = ?`).get(employee.id);
    if (balance) {
      if (type === 'Paid Leave' && balance.paid_leave < diffDays) {
        return res.status(400).json({ success: false, error: `Insufficient Paid Leave balance. Available: ${balance.paid_leave} day(s), Requested: ${diffDays} day(s).` });
      }
      if (type === 'Sick Leave' && balance.sick_leave < diffDays) {
        return res.status(400).json({ success: false, error: `Insufficient Sick Leave balance. Available: ${balance.sick_leave} day(s), Requested: ${diffDays} day(s).` });
      }
    }

    const leaveId = `LR-${Math.floor(100 + Math.random() * 900)}`;
    const appliedOn = new Date().toISOString().split('T')[0];

    db.prepare(`
      INSERT INTO leave_requests (id, employee_id, type, start_date, end_date, days, reason, status, applied_on)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)
    `).run(leaveId, employee.id, type, startDate, endDate, diffDays, reason, appliedOn);

    logAuditEvent(userId, req.user.email, 'SUBMIT_LEAVE_REQUEST', 'LEAVE_REQUEST', leaveId, { type, days: diffDays });

    return res.status(201).json({
      success: true,
      message: `Leave request ${leaveId} submitted successfully and sent to HR for approval.`,
      leaveRequest: {
        id: leaveId,
        type,
        startDate,
        endDate,
        days: diffDays,
        status: 'PENDING'
      }
    });

  } catch (err) {
    console.error('Apply Leave Error:', err);
    return res.status(500).json({ success: false, error: 'Failed to submit leave application.' });
  }
}

// 2. Employee View Own Leave History & Balances
export async function getMyLeaves(req, res) {
  try {
    const employee = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(req.user.id);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const requests = db.prepare(`SELECT * FROM leave_requests WHERE employee_id = ? ORDER BY applied_on DESC`).all(employee.id);
    const balance = db.prepare(`SELECT * FROM leave_balances WHERE employee_id = ?`).get(employee.id);

    return res.status(200).json({
      success: true,
      requests,
      balance: balance || { paid_leave: 12, sick_leave: 6, casual_leave: 4 }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve leave history.' });
  }
}

// 3. Admin View All Leave Requests (With search/filter)
export async function getAllLeaves(req, res) {
  try {
    const { status, type, search } = req.query;

    let query = `
      SELECT l.*, e.emp_id, e.full_name, e.designation, d.name as department_name, u.id as user_id
      FROM leave_requests l
      JOIN employees e ON l.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ` AND l.status = ?`;
      params.push(status);
    }

    if (type) {
      query += ` AND l.type = ?`;
      params.push(type);
    }

    if (search) {
      query += ` AND (e.full_name LIKE ? OR e.emp_id LIKE ? OR l.id LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY CASE WHEN l.status = 'PENDING' THEN 1 ELSE 2 END, l.applied_on DESC`;

    const requests = db.prepare(query).all(...params);

    return res.status(200).json({
      success: true,
      requests
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch leave requests.' });
  }
}

// 4. Admin Approve Leave Request
export async function approveLeave(req, res) {
  try {
    const { id } = req.params;
    const { adminComment = 'Approved by HR Administrator' } = req.body;

    const request = db.prepare(`SELECT l.*, e.user_id, e.full_name FROM leave_requests l JOIN employees e ON l.employee_id = e.id WHERE l.id = ?`).get(id);

    if (!request) {
      return res.status(404).json({ success: false, error: 'Leave request not found.' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ success: false, error: `Leave request is already ${request.status}.` });
    }

    // Update Status
    db.prepare(`UPDATE leave_requests SET status = 'APPROVED', admin_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(adminComment, id);

    // Deduct Leave Balance
    if (request.type === 'Paid Leave') {
      db.prepare(`UPDATE leave_balances SET paid_leave = MAX(0, paid_leave - ?) WHERE employee_id = ?`).run(request.days, request.employee_id);
    } else if (request.type === 'Sick Leave') {
      db.prepare(`UPDATE leave_balances SET sick_leave = MAX(0, sick_leave - ?) WHERE employee_id = ?`).run(request.days, request.employee_id);
    } else if (request.type === 'Casual Leave') {
      db.prepare(`UPDATE leave_balances SET casual_leave = MAX(0, casual_leave - ?) WHERE employee_id = ?`).run(request.days, request.employee_id);
    }

    // Create Notification for Employee
    const notifId = `notif-${Date.now()}`;
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, type)
      VALUES (?, ?, ?, ?, 'success')
    `).run(notifId, request.user_id, 'Leave Request Approved', `Your ${request.type} request (${request.id}) from ${request.start_date} to ${request.end_date} has been approved.`);

    logAuditEvent(req.user.id, req.user.email, 'APPROVE_LEAVE_REQUEST', 'LEAVE_REQUEST', id, { employee: request.full_name });

    return res.status(200).json({
      success: true,
      message: `Leave request ${id} approved successfully.`
    });

  } catch (err) {
    console.error('Approve Leave Error:', err);
    return res.status(500).json({ success: false, error: 'Failed to approve leave request.' });
  }
}

// 5. Admin Reject Leave Request
export async function rejectLeave(req, res) {
  try {
    const { id } = req.params;
    const { adminComment = 'Rejected by HR Administrator' } = req.body;

    const request = db.prepare(`SELECT l.*, e.user_id, e.full_name FROM leave_requests l JOIN employees e ON l.employee_id = e.id WHERE l.id = ?`).get(id);

    if (!request) {
      return res.status(404).json({ success: false, error: 'Leave request not found.' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ success: false, error: `Leave request is already ${request.status}.` });
    }

    db.prepare(`UPDATE leave_requests SET status = 'REJECTED', admin_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`).run(adminComment, id);

    // Create Notification for Employee
    const notifId = `notif-${Date.now()}`;
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, type)
      VALUES (?, ?, ?, ?, 'danger')
    `).run(notifId, request.user_id, 'Leave Request Rejected', `Your ${request.type} request (${request.id}) was rejected by HR. Remark: ${adminComment}`);

    logAuditEvent(req.user.id, req.user.email, 'REJECT_LEAVE_REQUEST', 'LEAVE_REQUEST', id, { employee: request.full_name, reason: adminComment });

    return res.status(200).json({
      success: true,
      message: `Leave request ${id} rejected.`
    });

  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to reject leave request.' });
  }
}
