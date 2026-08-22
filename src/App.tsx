/* ==========================================================================
   DAYFLOW HRMS - React Application Router & Main Controller
   ========================================================================== */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { AdminDashboard } from './components/AdminDashboard';
import { EmployeeDashboard } from './components/EmployeeDashboard';
import { EmployeeManagement } from './components/EmployeeManagement';
import { AttendanceManager } from './components/AttendanceManager';
import { LeaveManager } from './components/LeaveManager';
import { PayrollManager } from './components/PayrollManager';
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { AuditLogsViewer } from './components/AuditLogsViewer';
import { LoginModal } from './components/LoginModal';
import { LogOut, AlertCircle, CheckCircle } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user, role, isLoading, logout } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toasts, setToasts] = useState<Array<{ id: number; title: string; message: string; type: string }>>([]);

  const addToast = (title: string, message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-600 font-semibold text-sm">Loading Dayflow HRMS...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginModal onShowToast={addToast} />;
  }

  const isAdmin = role === 'ADMIN';

  return (
    <div id="app">
      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <div className="toast-icon">
              {t.type === 'error' ? <AlertCircle className="w-5 h-5 text-red-600" /> : <CheckCircle className="w-5 h-5 text-emerald-600" />}
            </div>
            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              <div className="toast-message">{t.message}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onLogoutClick={() => setShowLogoutModal(true)}
      />

      {/* Main Shell */}
      <div className="main-wrapper">
        <Navbar
          onMobileToggle={() => {
            document.getElementById('sidebar')?.classList.toggle('mobile-open');
          }}
          onNotificationsClick={() => setCurrentTab(isAdmin ? 'reports' : 'notifications')}
          onProfileClick={() => setCurrentTab(isAdmin ? 'dashboard' : 'profile')}
        />

        <main className="content-container">
          {currentTab === 'dashboard' && (
            isAdmin ? <AdminDashboard onNavigate={setCurrentTab} /> : <EmployeeDashboard onNavigate={setCurrentTab} onOpenApplyLeave={() => setCurrentTab('leave')} onShowToast={addToast} />
          )}

          {currentTab === 'employees' && isAdmin && (
            <EmployeeManagement onShowToast={addToast} />
          )}

          {currentTab === 'attendance' && (
            <AttendanceManager onShowToast={addToast} />
          )}

          {currentTab === 'leave' && (
            <LeaveManager onShowToast={addToast} />
          )}

          {currentTab === 'payroll' && (
            <PayrollManager onShowToast={addToast} />
          )}

          {currentTab === 'reports' && isAdmin && (
            <ReportsAnalytics onShowToast={addToast} />
          )}

          {currentTab === 'audit' && isAdmin && (
            <AuditLogsViewer />
          )}

          {currentTab === 'profile' && !isAdmin && (
            <EmployeeDashboard onNavigate={setCurrentTab} onOpenApplyLeave={() => setCurrentTab('leave')} onShowToast={addToast} />
          )}

          {currentTab === 'notifications' && (
            <div className="card">
              <div className="card-title mb-4">Notifications & Alerts</div>
              <p className="text-slate-500 text-sm">All notifications are up to date.</p>
            </div>
          )}

          {currentTab === 'settings' && (
            <div className="card max-w-lg">
              <div className="card-title mb-4">System Settings</div>
              <p className="text-slate-500 text-sm mb-4">Manage password requirements, security settings, and notifications.</p>
              <button className="btn btn-primary" onClick={() => addToast('Settings Saved', 'Preferences saved successfully.', 'success')}>
                Save Preferences
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Logout Modal */}
      {showLogoutModal && (
        <div className="modal-backdrop active">
          <div className="modal-content max-w-sm text-center p-6">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-3">
              <LogOut className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold">Logout</h3>
            <p className="text-slate-500 text-sm mt-1 mb-6">Are you sure you want to logout?</p>
            <div className="flex gap-3 justify-center">
              <button className="btn btn-outline" onClick={() => setShowLogoutModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => { setShowLogoutModal(false); logout(); }}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
