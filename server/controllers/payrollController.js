/* ==========================================================================
   DAYFLOW HRMS - Payroll Management Controller
   Salary Calculation, Payslip Generation, and Read-Only Views
   ========================================================================== */

import { db } from '../db.js';
import { logAuditEvent } from '../middleware/auth.js';

// 1. Employee Read-Only Payroll History & Current Payslip
export async function getMyPayroll(req, res) {
  try {
    const employee = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(req.user.id);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const payrolls = db.prepare(`SELECT * FROM payrolls WHERE employee_id = ? ORDER BY created_at DESC`).all(employee.id);
    const empRecord = db.prepare(`SELECT basic_salary, allowances, deductions, net_salary FROM employees WHERE id = ?`).get(employee.id);

    return res.status(200).json({
      success: true,
      payrolls,
      currentStructure: empRecord
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to retrieve payroll data.' });
  }
}

// 2. Admin All Payrolls View
export async function getAllPayroll(req, res) {
  try {
    const { month, year, search } = req.query;

    let query = `
      SELECT p.*, e.emp_id, e.full_name, e.designation, d.name as department_name
      FROM payrolls p
      JOIN employees e ON p.employee_id = e.id
      LEFT JOIN departments d ON e.department_id = d.id
      WHERE 1=1
    `;
    const params = [];

    if (month) {
      query += ` AND p.month = ?`;
      params.push(month);
    }

    if (year) {
      query += ` AND p.year = ?`;
      params.push(parseInt(year));
    }

    if (search) {
      query += ` AND (e.full_name LIKE ? OR e.emp_id LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY p.created_at DESC`;

    const payrolls = db.prepare(query).all(...params);

    return res.status(200).json({
      success: true,
      payrolls
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to fetch payroll overview.' });
  }
}

// 3. Admin Generate Payslip for Employee
export async function createPayroll(req, res) {
  try {
    const { employeeId, month, year, basicSalary, allowances, deductions, payPeriod } = req.body;

    if (!employeeId || !month || !year) {
      return res.status(400).json({ success: false, error: 'Employee ID, month, and year are required.' });
    }

    const employee = db.prepare(`SELECT id, full_name, user_id FROM employees WHERE id = ? OR emp_id = ?`).get(employeeId, employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const basic = parseFloat(basicSalary || 30000);
    const allow = parseFloat(allowances || 18000);
    const deduc = parseFloat(deductions || 3000);
    const gross = basic + allow;
    const net = gross - deduc;

    const id = `pay-${Date.now()}`;
    const period = payPeriod || `01 ${month} ${year} - 30 ${month} ${year}`;

    db.prepare(`
      INSERT INTO payrolls (id, employee_id, month, year, basic_salary, allowances, deductions, gross_salary, net_salary, payment_status, pay_period)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID', ?)
    `).run(id, employee.id, month, parseInt(year), basic, allow, deduc, gross, net, period);

    // Notification
    const notifId = `notif-${Date.now()}`;
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, type)
      VALUES (?, ?, ?, ?, 'success')
    `).run(notifId, employee.user_id, `Salary Slip Generated for ${month} ${year}`, `Your net payout of ₹${net.toLocaleString()} has been processed.`);

    logAuditEvent(req.user.id, req.user.email, 'GENERATE_PAYROLL', 'PAYROLL', id, { employee: employee.full_name, net });

    return res.status(201).json({
      success: true,
      message: `Payslip for ${employee.full_name} (${month} ${year}) generated successfully.`,
      payrollId: id
    });

  } catch (err) {
    console.error('Create Payroll Error:', err);
    return res.status(500).json({ success: false, error: 'Failed to generate payslip.' });
  }
}
