/* ==========================================================================
   DAYFLOW HRMS - Employee Dashboard Component
   Includes Client-Side Image Resizing & Profile Photo Updates
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { Clock, CheckCircle, Calendar, Wallet, User, Plus, Activity, Camera, Upload } from 'lucide-react';

interface EmployeeDashboardProps {
  onNavigate: (tab: string) => void;
  onOpenApplyLeave: () => void;
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300'
];

// Helper: Compress/Resize raw camera photo to crisp 400x400 avatar (~40KB)
function compressAndResizeImage(dataUrl: string, maxDim = 400, quality = 0.85): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl || dataUrl.startsWith('http')) {
      return resolve(dataUrl);
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = dataUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
  });
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ 
  onNavigate, onOpenApplyLeave, onShowToast 
}) => {
  const { employee, refreshUser } = useAuth();
  const [attendance, setAttendance] = useState<any>(null);
  const [leaveData, setLeaveData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Avatar Edit Modal State
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(employee?.profile_picture || PRESET_AVATARS[0]);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (employee?.profile_picture) {
      setSelectedPhoto(employee.profile_picture);
    }
  }, [employee]);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    const [attRes, leaveRes] = await Promise.all([
      apiRequest('/attendance/my'),
      apiRequest('/leaves/my')
    ]);

    if (attRes.success && attRes.attendance) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayRecord = attRes.attendance.find((a: any) => a.date === todayStr);
      setAttendance(todayRecord || null);
    }

    if (leaveRes.success) {
      setLeaveData(leaveRes);
    }
    setIsLoading(false);
  };

  const handleCheckIn = async () => {
    const res = await apiRequest('/attendance/check-in', 'POST');
    if (res.success) {
      onShowToast('Checked In Successfully', res.message, 'success');
      fetchDashboardData();
      refreshUser();
    } else {
      onShowToast('Check-In Failed', res.error || 'Failed to check in.', 'error');
    }
  };

  const handleCheckOut = async () => {
    const res = await apiRequest('/attendance/check-out', 'POST');
    if (res.success) {
      onShowToast('Checked Out Successfully', res.message, 'success');
      fetchDashboardData();
      refreshUser();
    } else {
      onShowToast('Check-Out Failed', res.error || 'Failed to check out.', 'error');
    }
  };

  // Browser Local Image Picker with Automatic Canvas Resizing
  const handleLocalImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const rawDataUrl = event.target.result as string;
          const compressed = await compressAndResizeImage(rawDataUrl, 400, 0.85);
          setSelectedPhoto(compressed);
          onShowToast('Image Optimized', 'Photo compressed and ready for save.', 'info');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Profile Photo Update
  const handleSaveProfilePhoto = async () => {
    if (!employee) return;
    setIsSavingPhoto(true);

    // Ensure photo is optimized before uploading
    const finalPhoto = await compressAndResizeImage(selectedPhoto, 400, 0.85);

    const res = await apiRequest(`/employees/${employee.id}`, 'PUT', {
      profilePicture: finalPhoto,
      profile_picture: finalPhoto
    });

    setIsSavingPhoto(false);

    if (res.success) {
      onShowToast('Profile Photo Updated', 'Your profile picture has been updated.', 'success');
      setShowPhotoModal(false);
      await refreshUser();
    } else {
      onShowToast('Update Failed', res.error || 'Failed to save profile picture.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Greeting Header & Profile Photo Quick Edit */}
      <div className="dashboard-header flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative group cursor-pointer" onClick={() => setShowPhotoModal(true)} title="Click to Change Profile Photo">
            <img 
              src={employee?.profile_picture || PRESET_AVATARS[0]} 
              className="w-16 h-16 rounded-full object-cover border-2 border-emerald-600 shadow" 
              alt={employee?.full_name} 
            />
            <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <h1 className="greeting-text">
              Good Morning, {employee?.full_name || 'Harsith'} 👋
            </h1>
            <p className="greeting-subtitle">Here's your work summary and shift status for today.</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn btn-outline btn-sm" onClick={() => setShowPhotoModal(true)}>
            <Camera className="w-4 h-4 text-emerald-700" /> Change Profile Photo
          </button>
          
          <div className="dashboard-quick-pill hidden md:flex">
            <div>
              <div className="pill-info-label">Shift Status</div>
              <div className="pill-info-val flex items-center gap-1">
                <CheckCircle className="w-4 h-4 text-emerald-600 inline" />
                {attendance ? (attendance.check_out && attendance.check_out !== '--:--' ? 'Shift Completed' : 'On Shift (Present)') : 'Not Checked In'}
              </div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '1rem' }}>
              <div className="pill-info-label">Employee ID</div>
              <div className="pill-info-val" style={{ color: 'var(--text-main)' }}>
                {employee?.emp_id || 'EMP001'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards Grid */}
      <div className="summary-grid">
        {/* Card 1: Today's Attendance */}
        <div className="summary-card attendance-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Today's Attendance</div>
              <div className="summary-value flex items-center gap-2 mt-2">
                <span className={`badge ${attendance ? 'badge-success' : 'badge-warning'}`}>
                  <span className="badge-dot"></span>
                  {attendance ? (attendance.check_out && attendance.check_out !== '--:--' ? 'Shift Ended' : 'Present') : 'Not Punched'}
                </span>
              </div>
            </div>
            <div className="summary-icon">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Check-in:</span>
              <span className="meta-val">{attendance?.check_in || '--:--'}</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Check-out:</span>
              <span className="meta-val">{attendance?.check_out || '--:--'}</span>
            </div>
          </div>

          {!attendance ? (
            <button className="btn btn-primary btn-sm mt-4 w-full" onClick={handleCheckIn}>
              <Clock className="w-4 h-4" /> Check In Now
            </button>
          ) : (attendance.check_out === '--:--' || !attendance.check_out) ? (
            <button className="btn btn-outline btn-sm mt-4 w-full" onClick={handleCheckOut}>
              <CheckCircle className="w-4 h-4" /> Check Out Now
            </button>
          ) : (
            <button className="btn btn-secondary btn-sm mt-4 w-full" disabled>
              <CheckCircle className="w-4 h-4" /> Shift Logged ({attendance.working_hours})
            </button>
          )}
        </div>

        {/* Card 2: Leave Balance */}
        <div className="summary-card leave-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Leave Balance</div>
              <div className="summary-value">{leaveData?.balance?.paid_leave || 12} days</div>
            </div>
            <div className="summary-icon" style={{ backgroundColor: 'var(--info-bg)', color: 'var(--info)' }}>
              <Calendar className="w-5 h-5" />
            </div>
          </div>

          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Paid Leave:</span>
              <span className="meta-val">{leaveData?.balance?.paid_leave || 12} days</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Sick Leave:</span>
              <span className="meta-val">{leaveData?.balance?.sick_leave || 6} days</span>
            </div>
          </div>

          <button className="btn btn-secondary btn-sm mt-4 w-full" onClick={onOpenApplyLeave}>
            <Plus className="w-4 h-4" /> Apply for Leave
          </button>
        </div>

        {/* Card 3: Leave Requests */}
        <div className="summary-card requests-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Leave Requests</div>
              <div className="summary-value text-amber-600">
                {leaveData?.requests?.filter((r: any) => r.status === 'PENDING').length || 1} Pending
              </div>
            </div>
            <div className="summary-icon" style={{ backgroundColor: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <Activity className="w-5 h-5" />
            </div>
          </div>

          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Pending Approval:</span>
              <span className="meta-val text-amber-600 font-bold">
                {leaveData?.requests?.filter((r: any) => r.status === 'PENDING').length || 1}
              </span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Approved Requests:</span>
              <span className="meta-val text-emerald-600 font-bold">
                {leaveData?.requests?.filter((r: any) => r.status === 'APPROVED').length || 4}
              </span>
            </div>
          </div>

          <button className="btn btn-outline btn-sm mt-4 w-full" onClick={() => onNavigate('leave')}>
            View Leave Register
          </button>
        </div>

        {/* Card 4: Monthly Salary */}
        <div className="summary-card salary-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Monthly Salary</div>
              <div className="summary-value">₹{(employee?.net_salary || 45000).toLocaleString()}</div>
            </div>
            <div className="summary-icon">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Pay Cycle:</span>
              <span className="meta-val">Monthly</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Disbursement:</span>
              <span className="meta-val text-emerald-600 font-bold">Processed</span>
            </div>
          </div>

          <button className="btn btn-primary btn-sm mt-4 w-full" onClick={() => onNavigate('payroll')}>
            <Wallet className="w-4 h-4" /> View Payroll Slip
          </button>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <div className="dashboard-content-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Activity className="w-5 h-5 text-emerald-700" /> Today's Activity Feed
            </div>
            <span className="badge badge-info">Real-time</span>
          </div>

          <div className="activity-feed">
            <div className="activity-item">
              <div className="activity-icon-badge">
                <Clock className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="activity-details">
                <div className="activity-title">Attendance Check-In Logged</div>
                <div className="activity-desc">Punch recorded at 09:02 AM via NextFuture Web Portal.</div>
              </div>
              <div className="activity-time">09:02 AM Today</div>
            </div>

            <div className="activity-item">
              <div className="activity-icon-badge">
                <Calendar className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="activity-details">
                <div className="activity-title">Sick Leave Request Submitted</div>
                <div className="activity-desc">1 day Sick Leave request LR-104 submitted to HR.</div>
              </div>
              <div className="activity-time">Yesterday</div>
            </div>

            <div className="activity-item">
              <div className="activity-icon-badge">
                <Wallet className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="activity-details">
                <div className="activity-title">July Salary Slip Issued</div>
                <div className="activity-desc">Net payout ₹45,000 deposited to primary account.</div>
              </div>
              <div className="activity-time">01 Aug 2026</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Quick Action Shortcuts</div>
          </div>

          <div className="quick-actions-grid">
            <div className="action-btn-card" onClick={() => setShowPhotoModal(true)}>
              <div className="action-icon">
                <Camera className="w-5 h-5" />
              </div>
              <div className="action-label">Change Photo</div>
            </div>

            <div className="action-btn-card" onClick={() => onNavigate('attendance')}>
              <div className="action-icon">
                <Clock className="w-5 h-5" />
              </div>
              <div className="action-label">Attendance Log</div>
            </div>

            <div className="action-btn-card" onClick={onOpenApplyLeave}>
              <div className="action-icon">
                <Plus className="w-5 h-5" />
              </div>
              <div className="action-label">Apply Leave</div>
            </div>

            <div className="action-btn-card" onClick={() => onNavigate('payroll')}>
              <div className="action-icon">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="action-label">Payroll Slip</div>
            </div>
          </div>
        </div>
      </div>

      {/* Change Profile Photo Modal */}
      {showPhotoModal && (
        <div className="modal-backdrop active">
          <div className="modal-content max-w-md">
            <div className="modal-header">
              <h3 className="modal-title"><Camera className="w-5 h-5 text-emerald-700" /> Update Profile Picture</h3>
              <button className="modal-close" onClick={() => setShowPhotoModal(false)}>&times;</button>
            </div>
            <div className="modal-body space-y-4">
              <div className="flex flex-col items-center gap-3 p-4 bg-slate-50 border rounded-lg">
                <img src={selectedPhoto} className="w-24 h-24 rounded-full object-cover border-4 border-emerald-600 shadow-md" alt="Avatar Preview" />
                <div className="text-xs text-slate-500 font-semibold">Avatar Preview (Auto-Optimized)</div>
              </div>

              <div className="space-y-2">
                <label className="form-label text-xs font-bold flex items-center gap-1">
                  <Upload className="w-4 h-4 text-emerald-700 inline" /> Upload Photo from Computer
                </label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="form-control text-xs p-1"
                  onChange={handleLocalImageUpload}
                />
              </div>

              <div>
                <div className="text-xs text-slate-500 font-semibold mb-2">Or select from preset SaaS avatars:</div>
                <div className="flex gap-2 overflow-x-auto py-1 justify-center">
                  {PRESET_AVATARS.map((url, idx) => (
                    <img 
                      key={idx}
                      src={url} 
                      className={`w-10 h-10 rounded-full cursor-pointer border-2 ${selectedPhoto === url ? 'border-emerald-600 scale-110' : 'border-transparent opacity-70'}`}
                      onClick={() => setSelectedPhoto(url)}
                      alt="Preset"
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowPhotoModal(false)} disabled={isSavingPhoto}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSaveProfilePhoto} disabled={isSavingPhoto}>
                {isSavingPhoto ? 'Saving Photo...' : 'Save Profile Photo'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
