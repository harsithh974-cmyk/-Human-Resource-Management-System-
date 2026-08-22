/* ==========================================================================
   DAYFLOW HRMS - Employee Management Controller
   Explicit JavaScript Fallbacks for Pure SQLite Parameter Binding
   ========================================================================== */

import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { logAuditEvent } from '../middleware/auth.js';

// 1. Get All Employees
export async function getAllEmployees(req, res) {
  try {
    const { search = '', department = '', status = '', page = 1, limit = 50 } = req.query;

    let query = `
      SELECT e.*, d.name as department_name, u.role
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ` AND (e.full_name LIKE ? OR e.emp_id LIKE ? OR e.email LIKE ? OR e.designation LIKE ?)`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (department) {
      query += ` AND (e.department_id = ? OR d.name = ? OR d.code = ? OR d.name LIKE ?)`;
      params.push(department, department, department, `%${department}%`);
    }

    if (status) {
      query += ` AND e.employment_status = ?`;
      params.push(status);
    }

    query += ` ORDER BY e.emp_id ASC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const employees = db.prepare(query).all(...params);
    const countObj = db.prepare(`SELECT COUNT(*) as total FROM employees`).get();

    return res.status(200).json({
      success: true,
      employees,
      total: countObj.total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (err) {
    console.error('Error fetching employees:', err);
    return res.status(500).json({ success: false, error: 'Failed to fetch employees list.' });
  }
}

// 2. Get Employee Details By ID
export async function getEmployeeById(req, res) {
  try {
    const { id } = req.params;

    if (req.user.role === 'EMPLOYEE') {
      const currentEmp = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(req.user.id);
      if (!currentEmp || currentEmp.id !== id) {
        return res.status(403).json({ success: false, error: 'Forbidden: You can only view your own profile.' });
      }
    }

    const employee = db.prepare(`
      SELECT e.*, d.name as department_name, u.role
      FROM employees e
      LEFT JOIN departments d ON e.department_id = d.id
      LEFT JOIN users u ON e.user_id = u.id
      WHERE e.id = ? OR e.emp_id = ?
    `).get(id, id);

    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee record not found.' });
    }

    const leaveBalance = db.prepare(`SELECT * FROM leave_balances WHERE employee_id = ?`).get(employee.id);
    const documents = db.prepare(`SELECT * FROM documents WHERE employee_id = ?`).all(employee.id);
    const recentAttendance = db.prepare(`SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC LIMIT 10`).all(employee.id);

    return res.status(200).json({
      success: true,
      employee: {
        ...employee,
        leaveBalance: leaveBalance || { paid_leave: 12, sick_leave: 6, casual_leave: 4 },
        documents: documents || [],
        recentAttendance: recentAttendance || []
      }
    });
  } catch (err) {
    console.error('Error fetching employee detail:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve employee details.' });
  }
}

// 3. Create New Employee (Admin Only)
export async function createEmployee(req, res) {
  try {
    const {
      empId, fullName, email, password = 'Employee@123', phone, dob, gender = 'Other', address,
      profilePicture, profile_picture, departmentId, designation, joiningDate, reportingManager, basicSalary = 30000, allowances = 18000, deductions = 3000
    } = req.body;

    if (!empId || !fullName || !email) {
      return res.status(400).json({ success: false, error: 'Employee ID, Full Name, and Email are required.' });
    }

    const existing = db.prepare(`SELECT id FROM employees WHERE emp_id = ? OR email = ?`).get(empId, email);
    if (existing) {
      return res.status(409).json({ success: false, error: 'Employee ID or email already registered.' });
    }

    const userId = `usr-${Date.now()}`;
    const employeeId = `emp-${Date.now()}`;
    const passwordHash = await bcrypt.hash(password, 10);

    const bSalary = parseFloat(basicSalary || 30000);
    const allow = parseFloat(allowances || 18000);
    const deduc = parseFloat(deductions || 3000);
    const netSalary = (bSalary + allow) - deduc;

    const avatarUrl = profilePicture || profile_picture || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300';

    let deptObj = null;
    if (departmentId) {
      deptObj = db.prepare(`SELECT id FROM departments WHERE id = ? OR name = ? OR code = ?`).get(departmentId, departmentId, departmentId);
    }
    if (!deptObj) {
      deptObj = db.prepare(`SELECT id FROM departments LIMIT 1`).get();
    }

    const finalDeptId = deptObj ? deptObj.id : 'dept-01';

    db.prepare(`INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)`).run(
      userId, email, passwordHash, 'EMPLOYEE'
    );

    db.prepare(`
      INSERT INTO employees (id, emp_id, user_id, full_name, email, phone, dob, gender, address, profile_picture, department_id, designation, joining_date, reporting_manager, basic_salary, allowances, deductions, net_salary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      employeeId, empId, userId, fullName, email, phone || '+91 98765 43210', dob || '1996-05-15', gender,
      address || 'Chennai, Tamil Nadu, India', avatarUrl, finalDeptId, designation || 'Software Associate',
      joiningDate || new Date().toISOString().split('T')[0], reportingManager || 'Senior HR Admin',
      bSalary, allow, deduc, netSalary
    );

    db.prepare(`INSERT INTO leave_balances (id, employee_id, paid_leave, sick_leave, casual_leave) VALUES (?, ?, ?, ?, ?)`).run(
      `lb-${Date.now()}`, employeeId, 12, 6, 4
    );

    logAuditEvent(req.user.id, req.user.email, 'CREATE_EMPLOYEE', 'EMPLOYEE', employeeId, { empId, fullName, designation });

    return res.status(201).json({
      success: true,
      message: `Employee ${fullName} (${empId}) created successfully.`,
      employeeId
    });
  } catch (err) {
    console.error('Error creating employee:', err);
    return res.status(500).json({ success: false, error: 'Failed to create new employee.' });
  }
}

// 4. Update Employee (Fully Safe Parameter Binding for Node:sqlite)
export async function updateEmployee(req, res) {
  try {
    const { id } = req.params;
    const currentEmp = db.prepare(`SELECT * FROM employees WHERE id = ? OR emp_id = ?`).get(id, id);

    if (!currentEmp) {
      return res.status(404).json({ success: false, error: 'Employee record not found.' });
    }

    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin) {
      const loggedEmp = db.prepare(`SELECT id FROM employees WHERE user_id = ?`).get(req.user.id);
      if (!loggedEmp || loggedEmp.id !== currentEmp.id) {
        return res.status(403).json({ success: false, error: 'Forbidden: You can only edit your own profile.' });
      }
    }

    // Resolve profile avatar picture
    const newAvatar = req.body.profilePicture || req.body.profile_picture || currentEmp.profile_picture;
    const newPhone = req.body.phone || currentEmp.phone;
    const newAddress = req.body.address || currentEmp.address;

    if (isAdmin) {
      const newName = req.body.fullName || currentEmp.full_name;
      const newDesig = req.body.designation || currentEmp.designation;
      const newJoining = req.body.joiningDate || currentEmp.joining_date;
      const newStatus = req.body.employmentStatus || currentEmp.employment_status;
      const newManager = req.body.reportingManager || currentEmp.reporting_manager;

      let resolvedDeptId = currentEmp.department_id;
      if (req.body.departmentId) {
        const dObj = db.prepare(`SELECT id FROM departments WHERE id = ? OR name = ?`).get(req.body.departmentId, req.body.departmentId);
        if (dObj) resolvedDeptId = dObj.id;
      }

      const newBasic = req.body.basicSalary !== undefined ? parseFloat(req.body.basicSalary) : currentEmp.basic_salary;
      const newAllow = req.body.allowances !== undefined ? parseFloat(req.body.allowances) : currentEmp.allowances;
      const newDeduc = req.body.deductions !== undefined ? parseFloat(req.body.deductions) : currentEmp.deductions;
      const newNet = (newBasic + newAllow) - newDeduc;

      db.prepare(`
        UPDATE employees SET
          full_name = ?,
          phone = ?,
          address = ?,
          profile_picture = ?,
          department_id = ?,
          designation = ?,
          joining_date = ?,
          employment_status = ?,
          reporting_manager = ?,
          basic_salary = ?,
          allowances = ?,
          deductions = ?,
          net_salary = ?
        WHERE id = ?
      `).run(
        newName,
        newPhone,
        newAddress,
        newAvatar,
        resolvedDeptId,
        newDesig,
        newJoining,
        newStatus,
        newManager,
        newBasic,
        newAllow,
        newDeduc,
        newNet,
        currentEmp.id
      );

      logAuditEvent(req.user.id, req.user.email, 'ADMIN_UPDATE_EMPLOYEE', 'EMPLOYEE', currentEmp.id);

    } else {
      db.prepare(`
        UPDATE employees SET
          phone = ?,
          address = ?,
          profile_picture = ?
        WHERE id = ?
      `).run(
        newPhone,
        newAddress,
        newAvatar,
        currentEmp.id
      );

      logAuditEvent(req.user.id, req.user.email, 'EMPLOYEE_UPDATE_PROFILE', 'EMPLOYEE', currentEmp.id);
    }

    const updatedEmp = db.prepare(`SELECT * FROM employees WHERE id = ?`).get(currentEmp.id);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      employee: updatedEmp
    });

  } catch (err) {
    console.error('Error updating employee:', err);
    return res.status(500).json({ success: false, error: err.message || 'Failed to update employee details.' });
  }
}

// 5. Deactivate Employee
export async function deleteEmployee(req, res) {
  try {
    const { id } = req.params;
    const employee = db.prepare(`SELECT id, emp_id, full_name FROM employees WHERE id = ? OR emp_id = ?`).get(id, id);

    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    db.prepare(`UPDATE employees SET employment_status = 'Inactive' WHERE id = ?`).run(employee.id);

    logAuditEvent(req.user.id, req.user.email, 'DEACTIVATE_EMPLOYEE', 'EMPLOYEE', employee.id, { empId: employee.emp_id });

    return res.status(200).json({
      success: true,
      message: `Employee ${employee.full_name} (${employee.emp_id}) deactivated successfully.`
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to deactivate employee.' });
  }
}
