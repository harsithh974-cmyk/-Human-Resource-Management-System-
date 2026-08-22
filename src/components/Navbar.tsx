/* ==========================================================================
   DAYFLOW HRMS - Topbar Header Component
   ========================================================================== */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Search, Calendar, Bell, Menu, Shield } from 'lucide-react';

interface NavbarProps {
  onMobileToggle: () => void;
  onNotificationsClick: () => void;
  onProfileClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onMobileToggle, onNotificationsClick, onProfileClick }) => {
  const { user, employee, role } = useAuth();
  const isAdmin = role === 'ADMIN';

  return (
    <header className="topbar">
      <button className="mobile-toggle" onClick={onMobileToggle} aria-label="Toggle Menu">
        <Menu className="w-5 h-5" />
      </button>

      <div className="topbar-search">
        <Search className="search-icon w-4 h-4" />
        <input type="text" placeholder="Search employees, ID, documents, requests..." />
      </div>

      <div className="topbar-right">
        <div className="date-pill">
          <Calendar className="w-4 h-4" style={{ color: 'var(--primary)' }} />
          <span>Saturday, 22 Aug 2026</span>
        </div>

        <div className="icon-btn-wrapper">
          <button className="icon-btn" onClick={onNotificationsClick} title="Notifications">
            <Bell className="w-4 h-4" />
          </button>
          <span className="notification-dot"></span>
        </div>

        <div 
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
          onClick={onProfileClick}
        >
          <img
            src={employee?.profile_picture || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300"}
            alt="User"
            className="user-avatar-sm"
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="font-semibold" style={{ fontSize: '0.875rem', lineHeight: '1.2' }}>
              {employee?.full_name || (isAdmin ? 'Senior HR Admin' : 'Harsith')}
            </span>
            <span style={{ fontSize: '0.7rem', color: isAdmin ? 'var(--primary)' : 'var(--text-muted)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              {isAdmin && <Shield className="w-3 h-3 text-emerald-600 inline" />}
              {isAdmin ? 'ADMIN OFFICER' : (employee?.emp_id || 'EMPLOYEE')}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
