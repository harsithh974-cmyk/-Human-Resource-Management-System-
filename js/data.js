/* ==========================================================================
   DAYFLOW HRMS - Initial Mock Dataset
   Employee: Harsith (EMP001)
   ========================================================================== */

const initialEmployeeData = {
  // Personal Info
  fullName: "Harsith",
  email: "harsith@example.com",
  phone: "+91 98765 43210",
  dob: "20 August 2006",
  address: "Karur, Tamil Nadu, India",
  profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300",

  // Job Info (Read-Only)
  employeeId: "EMP001",
  department: "Information Technology",
  designation: "Software Developer",
  joiningDate: "01 June 2025",
  employmentType: "Full Time",
  manager: "HR Manager",
  status: "Active",

  // Salary Info (Read-Only)
  salary: {
    basic: 30000,
    allowances: 18000,
    deductions: 3000,
    net: 45000,
    currency: "₹",
    payCycle: "Monthly"
  },

  // Today's Attendance
  todayAttendance: {
    status: "Present",
    checkIn: "09:02 AM",
    checkOut: "--:--",
    totalHours: "3h 45m"
  },

  // Leave Balances
  leaveBalance: {
    paidLeave: 12,
    sickLeave: 6,
    casualLeave: 4
  },

  // Leave Requests Summary
  leaveRequestsSummary: {
    pending: 1,
    approved: 4,
    rejected: 0
  },

  // Detailed Leave Requests History
  leaveRequests: [
    {
      id: "LR-104",
      type: "Sick Leave",
      startDate: "2026-08-25",
      endDate: "2026-08-25",
      days: 1,
      reason: "Medical Checkup & Routine Blood Test",
      status: "Pending",
      appliedOn: "2026-08-21"
    },
    {
      id: "LR-103",
      type: "Paid Leave",
      startDate: "2026-07-10",
      endDate: "2026-07-12",
      days: 3,
      reason: "Family Function in Hometown",
      status: "Approved",
      appliedOn: "2026-07-02"
    },
    {
      id: "LR-102",
      type: "Casual Leave",
      startDate: "2026-06-18",
      endDate: "2026-06-18",
      days: 1,
      reason: "Personal Emergency Work",
      status: "Approved",
      appliedOn: "2026-06-15"
    }
  ],

  // Recent Activity Feed
  activities: [
    {
      id: "act-1",
      type: "attendance",
      title: "Checked In Successfully",
      desc: "Attendance logged at 09:02 AM from Karur Office IP.",
      time: "09:02 AM Today",
      icon: "fa-clock"
    },
    {
      id: "act-2",
      type: "leave",
      title: "Leave Request Submitted",
      desc: "Applied for 1 day Sick Leave on 25 Aug 2026.",
      time: "Yesterday, 04:30 PM",
      icon: "fa-calendar-alt"
    },
    {
      id: "act-3",
      type: "payroll",
      title: "July Salary Slip Generated",
      desc: "Net payout ₹45,000 processed into HDFC Bank Account.",
      time: "01 Aug 2026",
      icon: "fa-file-invoice-dollar"
    },
    {
      id: "act-4",
      type: "system",
      title: "Profile Reviewed by HR",
      desc: "Document verification completed by HR Manager.",
      time: "20 Jul 2026",
      icon: "fa-user-check"
    }
  ],

  // Document Center
  documents: [
    {
      id: "doc-01",
      name: "Offer Letter",
      category: "Onboarding",
      uploadStatus: "Verified",
      uploadDate: "01 Jun 2025",
      fileType: "PDF",
      fileSize: "1.4 MB",
      contentSummary: "Official Employment Offer Letter for Software Developer position at Dayflow HRMS."
    },
    {
      id: "doc-02",
      name: "Employee ID Card",
      category: "Identity",
      uploadStatus: "Verified",
      uploadDate: "02 Jun 2025",
      fileType: "PDF",
      fileSize: "850 KB",
      contentSummary: "Digital Copy of Employee Identification Badge (EMP001)."
    },
    {
      id: "doc-03",
      name: "Joining Document",
      category: "Onboarding",
      uploadStatus: "Verified",
      uploadDate: "01 Jun 2025",
      fileType: "PDF",
      fileSize: "2.1 MB",
      contentSummary: "Signed NDA, Code of Conduct & Background Verification Consent Form."
    },
    {
      id: "doc-04",
      name: "Salary Slip - July 2026",
      category: "Payroll",
      uploadStatus: "Verified",
      uploadDate: "01 Aug 2026",
      fileType: "PDF",
      fileSize: "620 KB",
      contentSummary: "Official Payslip for July 2026 showing Basic, Allowances & Deductions."
    }
  ]
};
