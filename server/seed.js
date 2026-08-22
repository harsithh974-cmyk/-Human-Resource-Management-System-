/* ==========================================================================
   DAYFLOW HRMS - Database Seed Script
   Populates realistic demo data with high-resolution profile avatars
   ========================================================================== */

import bcrypt from 'bcryptjs';
import { db, initDbSchema } from './db.js';

export async function seedDatabase() {
  initDbSchema();

  console.log('🌱 Seeding Dayflow HRMS Database...');

  db.exec(`
    DELETE FROM audit_logs;
    DELETE FROM documents;
    DELETE FROM notifications;
    DELETE FROM payrolls;
    DELETE FROM leave_balances;
    DELETE FROM leave_requests;
    DELETE FROM attendance;
    DELETE FROM employees;
    DELETE FROM departments;
    DELETE FROM users;
  `);

  // 1. Departments
  const deptIT = 'dept-01';
  const deptHR = 'dept-02';
  const deptSales = 'dept-03';
  const deptFin = 'dept-04';

  db.prepare(`INSERT INTO departments (id, name, code) VALUES (?, ?, ?)`).run(deptIT, 'Information Technology', 'IT');
  db.prepare(`INSERT INTO departments (id, name, code) VALUES (?, ?, ?)`).run(deptHR, 'Human Resources', 'HR');
  db.prepare(`INSERT INTO departments (id, name, code) VALUES (?, ?, ?)`).run(deptSales, 'Sales & Marketing', 'MKT');
  db.prepare(`INSERT INTO departments (id, name, code) VALUES (?, ?, ?)`).run(deptFin, 'Finance & Accounting', 'FIN');

  // Hashes
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const employeePasswordHash = await bcrypt.hash('Employee@123', 10);

  // 2. Admin Account
  const adminUserId = 'usr-admin-01';
  const adminEmpId = 'emp-admin-01';
  db.prepare(`INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)`).run(
    adminUserId, 'admin@dayflow.com', adminPasswordHash, 'ADMIN'
  );
  db.prepare(`
    INSERT INTO employees (id, emp_id, user_id, full_name, email, phone, dob, gender, address, profile_picture, department_id, designation, joining_date, employment_status, reporting_manager, basic_salary, allowances, deductions, net_salary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    adminEmpId, 'EMP000', adminUserId, 'Senior HR Admin', 'admin@dayflow.com', '+91 99999 11111', '1990-01-15', 'Female', 'Dayflow HQ, Tech Park, Chennai',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300',
    deptHR, 'HR Director', '2024-01-01', 'Active', 'Executive Board', 50000, 25000, 5000, 70000
  );

  // 3. Harsith (EMP001)
  const emp1UserId = 'usr-emp-01';
  const emp1Id = 'emp-01';
  db.prepare(`INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)`).run(
    emp1UserId, 'harsith@dayflow.com', employeePasswordHash, 'EMPLOYEE'
  );
  db.prepare(`
    INSERT INTO employees (id, emp_id, user_id, full_name, email, phone, dob, gender, address, profile_picture, department_id, designation, joining_date, employment_status, reporting_manager, basic_salary, allowances, deductions, net_salary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    emp1Id, 'EMP001', emp1UserId, 'Harsith', 'harsith@dayflow.com', '+91 98765 43210', '2006-08-20', 'Male', 'Karur, Tamil Nadu, India',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
    deptIT, 'Software Developer', '2025-06-01', 'Active', 'Senior HR Admin', 30000, 18000, 3000, 45000
  );
  db.prepare(`INSERT INTO leave_balances (id, employee_id, paid_leave, sick_leave, casual_leave) VALUES (?, ?, ?, ?, ?)`).run(
    'lb-01', emp1Id, 12, 6, 4
  );

  // 4. Employees EMP002 to EMP010 with HD Profile Avatars
  const avatars = [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=300',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=300'
  ];

  const additionalEmployees = [
    { empId: 'EMP002', name: 'Aarav Sharma', email: 'aarav@dayflow.com', dept: deptIT, desig: 'Frontend Engineer', salary: 42000, status: 'Active', gender: 'Male' },
    { empId: 'EMP003', name: 'Priya Patel', email: 'priya@dayflow.com', dept: deptHR, desig: 'HR Specialist', salary: 38000, status: 'Active', gender: 'Female' },
    { empId: 'EMP004', name: 'Rohan Verma', email: 'rohan@dayflow.com', dept: deptSales, desig: 'Sales Manager', salary: 48000, status: 'Active', gender: 'Male' },
    { empId: 'EMP005', name: 'Ananya Iyer', email: 'ananya@dayflow.com', dept: deptFin, desig: 'Senior Accountant', salary: 46000, status: 'Active', gender: 'Female' },
    { empId: 'EMP006', name: 'Karthik Raja', email: 'karthik@dayflow.com', dept: deptIT, desig: 'Backend Developer', salary: 44000, status: 'Active', gender: 'Male' },
    { empId: 'EMP007', name: 'Divya Nair', email: 'divya@dayflow.com', dept: deptSales, desig: 'Marketing Lead', salary: 41000, status: 'Active', gender: 'Female' },
    { empId: 'EMP008', name: 'Vikram Singh', email: 'vikram@dayflow.com', dept: deptFin, desig: 'Financial Analyst', salary: 43000, status: 'Active', gender: 'Male' },
    { empId: 'EMP009', name: 'Meera Das', email: 'meera@dayflow.com', dept: deptIT, desig: 'QA Automation Specialist', salary: 39000, status: 'Active', gender: 'Female' },
    { empId: 'EMP010', name: 'Siddharth Rao', email: 'siddharth@dayflow.com', dept: deptHR, desig: 'Talent Acquisition Executive', salary: 37000, status: 'Active', gender: 'Male' }
  ];

  for (let i = 0; i < additionalEmployees.length; i++) {
    const e = additionalEmployees[i];
    const uId = `usr-emp-0${i + 2}`;
    const eId = `emp-0${i + 2}`;
    
    db.prepare(`INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)`).run(
      uId, e.email, employeePasswordHash, 'EMPLOYEE'
    );
    
    db.prepare(`
      INSERT INTO employees (id, emp_id, user_id, full_name, email, phone, dob, gender, address, profile_picture, department_id, designation, joining_date, employment_status, reporting_manager, basic_salary, allowances, deductions, net_salary)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      eId, e.empId, uId, e.name, e.email, `+91 98765 000${i+1}0`, '1995-05-12', e.gender, 'Chennai, Tamil Nadu, India',
      avatars[i], e.dept, e.desig, '2025-01-10', e.status, 'Senior HR Admin', Math.round(e.salary * 0.65), Math.round(e.salary * 0.35), 2000, e.salary
    );

    db.prepare(`INSERT INTO leave_balances (id, employee_id, paid_leave, sick_leave, casual_leave) VALUES (?, ?, ?, ?, ?)`).run(
      `lb-0${i + 2}`, eId, 12, 6, 4
    );

    db.prepare(`
      INSERT INTO attendance (id, employee_id, date, check_in, check_out, working_hours, status, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(`att-0${i+2}-1`, eId, '2026-08-22', '09:00 AM', '06:00 PM', '9h 00m', 'PRESENT', 'On-time check-in');
  }

  // Attendance Records for Harsith
  db.prepare(`
    INSERT INTO attendance (id, employee_id, date, check_in, check_out, working_hours, status, remarks)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run('att-h1', emp1Id, '2026-08-22', '09:02 AM', '--:--', 'In Progress', 'PRESENT', 'Logged via Dayflow Web Portal');

  // Leave Requests
  db.prepare(`
    INSERT INTO leave_requests (id, employee_id, type, start_date, end_date, days, reason, status, admin_comment, applied_on)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('LR-104', emp1Id, 'Sick Leave', '2026-08-25', '2026-08-25', 1, 'Medical Checkup & Routine Blood Test', 'PENDING', null, '2026-08-21');

  // Payroll Records
  db.prepare(`
    INSERT INTO payrolls (id, employee_id, month, year, basic_salary, allowances, deductions, gross_salary, net_salary, payment_status, pay_period)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('pay-h-july', emp1Id, 'July', 2026, 30000, 18000, 3000, 48000, 45000, 'PAID', '01 Jul 2026 - 31 Jul 2026');

  console.log('✅ Database seeded with high quality avatar profiles!');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase().catch(console.error);
}
