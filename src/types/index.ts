/* ==========================================================================
   DAYFLOW HRMS - TypeScript Models & Interfaces
   ========================================================================== */

export type UserRole = 'ADMIN' | 'EMPLOYEE';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  employee?: Employee | null;
  createdAt?: string;
}

export interface Department {
  id: string;
  name: string;
  code: string;
}

export interface Employee {
  id: string;
  emp_id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  profile_picture?: string;
  department_id: string;
  department_name?: string;
  designation: string;
  joining_date: string;
  employment_status: 'Active' | 'Inactive';
  reporting_manager: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  role?: UserRole;
  leaveBalance?: LeaveBalance;
  recentAttendance?: Attendance[];
  documents?: EmployeeDocument[];
}

export interface Attendance {
  id: string;
  employee_id: string;
  emp_id?: string;
  full_name?: string;
  designation?: string;
  department_name?: string;
  date: string;
  check_in: string;
  check_out: string;
  working_hours: string;
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE';
  remarks?: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  emp_id?: string;
  full_name?: string;
  designation?: string;
  department_name?: string;
  type: 'Paid Leave' | 'Sick Leave' | 'Casual Leave' | 'Unpaid Leave';
  start_date: string;
  end_date: string;
  days: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  admin_comment?: string;
  applied_on: string;
}

export interface LeaveBalance {
  id: string;
  employee_id: string;
  paid_leave: number;
  sick_leave: number;
  casual_leave: number;
}

export interface Payroll {
  id: string;
  employee_id: string;
  emp_id?: string;
  full_name?: string;
  designation?: string;
  department_name?: string;
  month: string;
  year: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
  gross_salary: number;
  net_salary: number;
  payment_status: 'PAID' | 'PENDING';
  pay_period: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'danger';
  is_read: number;
  created_at: string;
}

export interface EmployeeDocument {
  id: string;
  employee_id: string;
  name: string;
  category: string;
  upload_status: string;
  upload_date: string;
  file_type: string;
  file_size: string;
  content_summary: string;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  user_email?: string;
  action: string;
  entity: string;
  entity_id?: string;
  timestamp: string;
  metadata?: string;
}
