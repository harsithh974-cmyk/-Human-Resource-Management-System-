/* ==========================================================================
   NEXTFUTURE HRMS - Attendance Controller
   Accurate Working Hours Calculator & Time Parser
   ========================================================================== */

import { db } from '../db.js';
import { logAuditEvent } from '../middleware/auth.js';

// Helper to parse 12-hour/24-hour time string into total minutes
function parseTimeToMinutes(timeStr) {
  if (!timeStr || timeStr === '--:--') return 0;
  const str = timeStr.trim().toUpperCase();
  const isPM = str.includes('PM');
  const isAM = str.includes('AM');

  const cleaned = str.replace(/[^0-9:]/g, '');
  const parts = cleaned.split(':');
  if (parts.length < 2) return 0;

  let hours = parseInt(parts[0], 10);
  let minutes = parseInt(parts[1], 10);
  if (isNaN(hours)) hours = 0;
  if (isNaN(minutes)) minutes = 0;

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

// Helper to calculate exact working hours formatted as "Xh Ym"
function calculateDiffHours(checkInStr, checkOutStr) {
  const inMins = parseTimeToMinutes(checkInStr);
  const outMins = parseTimeToMinutes(checkOutStr);

  let diffMins = outMins - inMins;
  if (diffMins < 0) diffMins += 24 * 60; // Handle overnight shift

  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hrs}h ${mins}m`;
}

// 1. Employee Check-In
export async function checkIn(req, res) {
  try {
    const userId = req.user.id;
    const employee = db.prepare(`SELECT id, full_name FROM employees WHERE user_id = ?`).get(userId);

    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee record not found for this user.' });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const existing = db.prepare(`SELECT * FROM attendance WHERE employee_id = ? AND date = ?`).get(employee.id, todayStr);

    if (existing) {
      // Re-punch / Reset Check-In for today
      db.prepare(`
        UPDATE attendance SET check_in = ?, check_out = '--:--', working_hours = 'In Progress', status = 'PRESENT' WHERE id = ?
      `).run(timeStr, existing.id);

      logAuditEvent(userId, req.user.email, 'ATTENDANCE_RE_CHECK_IN', 'ATTENDANCE', existing.id, { time: timeStr, date: todayStr });

      return res.status(200).json({
        success: true,
        message: `Checked in successfully at ${timeStr}. Live shift timer started!`,
        attendance: {
          id: existing.id,
          date: todayStr,
          checkIn: timeStr,
          checkOut: '--:--',
          status: 'PRESENT'
        }
      });
    }

    const id = `att-${Date.now()}`;
    db.prepare(`
      INSERT INTO attendance (id, employee_id, date, check_in, check_out, working_hours, status, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, employee.id, todayStr, timeStr, '--:--', 'In Progress', 'PRESENT', 'Logged via NextFuture Portal');

    logAuditEvent(userId, req.user.email, 'ATTENDANCE_CHECK_IN', 'ATTENDANCE', id, { time: timeStr, date: todayStr });

    return res.status(200).json({
      success: true,
      message: `Checked in successfully at ${timeStr}. Live shift timer started!`,
      attendance: {
        id,
        date: todayStr,
        checkIn: timeStr,
        checkOut: '--:--',
        status: 'PRESENT'
      }
    });

  } catch (err) {
    console.error('Check-In Error:', err);
    return res.status(500).json({ success: false, error: 'Failed to process check-in.' });
  }
}

// 2. Employee Check-Out
export async function checkOut(req, res) {
  try {
    const userId = req.user.id;
    const employee = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(userId);

    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee record not found.' });
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    let attendance = db.prepare(`SELECT * FROM attendance WHERE employee_id = ? AND date = ?`).get(employee.id, todayStr);

    if (!attendance) {
      const id = `att-${Date.now()}`;
      db.prepare(`
        INSERT INTO attendance (id, employee_id, date, check_in, check_out, working_hours, status, remarks)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, employee.id, todayStr, '09:00 AM', timeStr, '8h 00m', 'PRESENT', 'Logged via NextFuture Portal');

      attendance = db.prepare(`SELECT * FROM attendance WHERE id = ?`).get(id);
    }

    // Calculate Exact Working Hours
    const hoursStr = calculateDiffHours(attendance.check_in, timeStr);

    db.prepare(`
      UPDATE attendance SET check_out = ?, working_hours = ? WHERE id = ?
    `).run(timeStr, hoursStr, attendance.id);

    logAuditEvent(userId, req.user.email, 'ATTENDANCE_CHECK_OUT', 'ATTENDANCE', attendance.id, { checkOut: timeStr, workingHours: hoursStr });

    return res.status(200).json({
      success: true,
      message: `Checked out successfully at ${timeStr}. Total working time: ${hoursStr}.`,
      attendance: {
        ...attendance,
        check_out: timeStr,
        working_hours: hoursStr
      }
    });

  } catch (err) {
    console.error('Check-Out Error:', err);
    return res.status(500).json({ success: false, error: 'Failed to process check-out.' });
  }
}

// 3. Employee Attendance History
export async function getMyAttendance(req, res) {
  try {
    const employee = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(req.user.id);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const records = db.prepare(`SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC LIMIT 30`).all(employee.id);

    const totalWorkingDays = Math.max(1, records.length);
    const presentDays = records.filter(r => r.status === 'PRESENT').length;
    const attendancePercentage = Math.round((presentDays / totalWorkingDays) * 100);

    return res.status(200).json({
      success: true,
      attendance: records,
      summary: {
        totalDays: totalWorkingDays,
        presentDays,
        attendancePercentage: `${attendancePercentage}%`
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch attendance history.' });
  }
}

// 4. Admin All Attendance Records Overview
export async function getAllAttendance(req, res) {
  try {
    const { date, department, search } = req.query;

    let query = `
      SELECT a.*, e.emp_id, e.full_name, e.designation, d.name as department_name
      FROM attendance a
      JOIN employees e ON a.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (date) {
      query += ` AND a.date = ?`;
      params.push(date);
    }

    if (department) {
      query += ` AND (e.department_id = ? OR d.name = ?)`;
      params.push(department, department);
    }

    if (search) {
      query += ` AND (e.full_name LIKE ? OR e.emp_id LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY a.date DESC, a.created_at DESC LIMIT 100`;

    const records = db.prepare(query).all(...params);

    return res.status(200).json({
      success: true,
      attendance: records
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch attendance records.' });
  }
}
