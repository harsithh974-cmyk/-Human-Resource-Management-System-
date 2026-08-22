/* ==========================================================================
   STAFFSPHERE HRMS - Sidebar Component
   ========================================================================== */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Users, User, Clock, CalendarDays, Wallet, 
  BarChart3, ShieldCheck, Bell, Settings, LogOut 
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onLogoutClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onTabChange, onLogoutClick }) => {
  const { role, user, employee } = useAuth();
  const isAdmin = role === 'ADMIN';

  const userName = isAdmin ? 'System Admin' : (employee?.full_name || 'Adhitya N');
  const userInitials = userName.substring(0, 1).toUpperCase();

  return (
    <aside className="sidebar">
      <div>
        {/* Brand Header */}
        <div className="sidebar-header">
          <div className="brand-logo">
            <div className="brand-icon font-extrabold text-sm" style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)' }}>
              SS
            </div>
            <span className="font-extrabold text-xl tracking-tight">StaffSphere</span>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="sidebar-nav">
          <div className="nav-section-title">
            {isAdmin ? 'MAIN MENU' : 'MAIN HUB'}
          </div>

          <a
            href="#"
            className={`nav-item ${currentTab === 'dashboard' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onTabChange('dashboard'); }}
          >
            <span className="nav-icon"><LayoutDashboard className="w-4 h-4" /></span>
            <span>Dashboard</span>
          </a>

          {isAdmin ? (
            <>
              <a
                href="#"
                className={`nav-item ${currentTab === 'employees' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('employees'); }}
              >
                <span className="nav-icon"><Users className="w-4 h-4" /></span>
                <span>Employees</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'attendance' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('attendance'); }}
              >
                <span className="nav-icon"><Clock className="w-4 h-4" /></span>
                <span>Attendance</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'leave' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('leave'); }}
              >
                <span className="nav-icon"><CalendarDays className="w-4 h-4" /></span>
                <span>Leave</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'payroll' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('payroll'); }}
              >
                <span className="nav-icon"><Wallet className="w-4 h-4" /></span>
                <span>Payroll</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'reports' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('reports'); }}
              >
                <span className="nav-icon"><BarChart3 className="w-4 h-4" /></span>
                <span>Analytics & Reports</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'audit' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('audit'); }}
              >
                <span className="nav-icon"><ShieldCheck className="w-4 h-4" /></span>
                <span>Audit Logs</span>
              </a>
            </>
          ) : (
            <>
              <div className="nav-section-title" style={{ marginTop: '1rem' }}>SELF SERVICE</div>

              <a
                href="#"
                className={`nav-item ${currentTab === 'profile' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('profile'); }}
              >
                <span className="nav-icon"><User className="w-4 h-4" /></span>
                <span>My Profile</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'attendance' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('attendance'); }}
              >
                <span className="nav-icon"><Clock className="w-4 h-4" /></span>
                <span>Attendance Log</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'leave' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('leave'); }}
              >
                <span className="nav-icon"><CalendarDays className="w-4 h-4" /></span>
                <span>Leave Management</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'payroll' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('payroll'); }}
              >
                <span className="nav-icon"><Wallet className="w-4 h-4" /></span>
                <span>Payroll & Slips</span>
              </a>

              <a
                href="#"
                className={`nav-item ${currentTab === 'notifications' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onTabChange('notifications'); }}
              >
                <span className="nav-icon"><Bell className="w-4 h-4" /></span>
                <span>Notifications</span>
              </a>
            </>
          )}

          <a
            href="#"
            className={`nav-item ${currentTab === 'settings' ? 'active' : ''}`}
            onClick={(e) => { e.preventDefault(); onTabChange('settings'); }}
          >
            <span className="nav-icon"><Settings className="w-4 h-4" /></span>
            <span>Settings</span>
          </a>
        </nav>
      </div>

      {/* User Footer Profile Pill */}
      <div className="sidebar-user">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="user-avatar-circle">
            {userInitials}
          </div>
          <div className="user-details">
            <div className="user-name">{userName}</div>
            <div className="user-role-badge">{isAdmin ? 'ADMIN' : 'Employee'}</div>
          </div>
        </div>

        <button className="logout-icon-btn" onClick={onLogoutClick} title="Logout">
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
