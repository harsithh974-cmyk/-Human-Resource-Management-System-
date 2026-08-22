# DAYFLOW — Human Resource Management System
> **Tagline:** *Every workday, perfectly aligned.*

Dayflow is a full-stack, enterprise-grade SaaS Human Resource Management System (HRMS) built with **React**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express.js**, **SQLite**, and **Prisma ORM**.

---

## ⚡ Key Features

- **Dual Role Management**: Strict Role-Based Access Control (RBAC) separating **ADMIN / HR OFFICER** and **EMPLOYEE** roles.
- **Admin & HR Portal**: Headcount statistics, attendance tracking, leave approval workflow, payroll processor, and Recharts analytics.
- **Employee Portal**: Shift check-in/out widget, working hours calculator, personal profile management with read-only job/salary cards, leave request portal, and PDF payslip viewer.
- **Attendance System**: Live check-in/out, double punch prevention, working hours calculation, and attendance percentage metrics.
- **Leave Approval Workflow**: Request submission, overlapping leave check, automatic leave balance deduction, and admin approval/rejection comments.
- **Payroll Management**: Structured basic, allowance, and deduction calculations with printable/downloadable payslips.
- **Security & Audit Logs**: JWT session authentication, bcrypt password hashing, input validation, and audit logging.

---

## 🛠️ Recommended Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (TypeScript) + Vite |
| **Styling** | Tailwind CSS + Custom Design System |
| **Backend** | Node.js + Express.js |
| **Database** | SQLite + Prisma ORM Schema |
| **Authentication** | JWT (JSON Web Tokens) with Server-Side RBAC |
| **Analytics & Icons** | Recharts + Lucide React |

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Database & Start Server
```bash
# Initialize SQLite database with demo accounts & records
node server/seed.js

# Start Express REST API Backend (Port 5000)
node server/index.js
```

### 3. Start Frontend Development App
```bash
cmd /c npx vite
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Evaluator Demo Credentials

Use these 1-click credentials on the login screen:

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin / HR** | `admin@dayflow.com` | `Admin@123` | Full system access, CRUD, leave approvals, reports |
| **Employee (Harsith)** | `harsith@dayflow.com` | `Employee@123` | Check-in/out, apply leave, view payslips, edit phone/address |

---

## 🧪 Automated API Tests

Run the backend verification test suite:
```bash
node server/tests/runTests.js
```
