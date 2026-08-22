/* ==========================================================================
   DAYFLOW HRMS - Leave Management Component & Approval Workflow
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { LeaveRequest } from '../types';
import { Plus } from 'lucide-react';

interface LeaveManagerProps {
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const LeaveManager: React.FC<LeaveManagerProps> = ({ onShowToast }) => {
  const { role } = useAuth();
  const isAdmin = role === 'ADMIN';

  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [balance, setBalance] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [adminComment, setAdminComment] = useState('');

  // Apply Form State
  const [applyForm, setApplyForm] = useState({
    type: 'Paid Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, [statusFilter]);

  const fetchLeaves = async () => {
    const endpoint = isAdmin ? `/leaves/all?status=${encodeURIComponent(statusFilter)}` : '/leaves/my';
    const res = await apiRequest(endpoint);

    if (res.success) {
      setRequests(res.requests || []);
      if (res.balance) setBalance(res.balance);
    }
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest('/leaves', 'POST', applyForm);
    if (res.success) {
      onShowToast('Leave Applied', res.message, 'success');
      setShowApplyModal(false);
      setApplyForm({ type: 'Paid Leave', startDate: '', endDate: '', reason: '' });
      fetchLeaves();
    } else {
      onShowToast('Application Failed', res.error || 'Failed to apply leave.', 'error');
    }
  };

  const handleApprove = async (id: string) => {
    const res = await apiRequest(`/leaves/${id}/approve`, 'PUT', { adminComment: adminComment || 'Approved by HR Administrator' });
    if (res.success) {
      onShowToast('Leave Approved', res.message, 'success');
      fetchLeaves();
    } else {
      onShowToast('Approval Error', res.error || 'Failed to approve leave.', 'error');
    }
  };

  const handleReject = async (id: string) => {
    const res = await apiRequest(`/leaves/${id}/reject`, 'PUT', { adminComment: adminComment || 'Rejected by HR Administrator' });
    if (res.success) {
      onShowToast('Leave Rejected', res.message, 'info');
      fetchLeaves();
    } else {
      onShowToast('Rejection Error', res.error || 'Failed to reject leave.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isAdmin ? 'Leave Approval Portal' : 'Leave Requests & Time-Off'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isAdmin ? 'Review, approve, or reject employee leave applications.' : 'Apply for leave, track approval status, and manage time-off balances.'}
          </p>
        </div>

        {!isAdmin && (
          <button className="btn btn-primary" onClick={() => setShowApplyModal(true)}>
            <Plus className="w-4 h-4" /> Apply New Leave
          </button>
        )}
      </div>

      {/* Balances Card for Employee */}
      {!isAdmin && balance && (
        <div className="summary-grid">
          <div className="summary-card">
            <div className="summary-card-title">Paid Leave Balance</div>
            <div className="summary-value" style={{ color: 'var(--primary-dark)' }}>{balance.paid_leave} Days</div>
            <div className="text-muted text-xs mt-2">Available Annual Quota</div>
          </div>
          <div className="summary-card leave-card">
            <div className="summary-card-title">Sick Leave Balance</div>
            <div className="summary-value" style={{ color: 'var(--info)' }}>{balance.sick_leave} Days</div>
            <div className="text-muted text-xs mt-2">Medical & Casualty Cover</div>
          </div>
          <div className="summary-card requests-card">
            <div className="summary-card-title">Casual Leave Balance</div>
            <div className="summary-value text-amber-600">{balance.casual_leave} Days</div>
            <div className="text-muted text-xs mt-2">Personal Urgent Leave</div>
          </div>
        </div>
      )}

      {/* Admin Filter Toolbar */}
      {isAdmin && (
        <div className="card flex gap-4 items-center justify-between">
          <div className="card-title">Leave Applications Register</div>
          <div className="flex gap-2">
            <select className="form-control text-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="PENDING">Pending Only</option>
              <option value="APPROVED">Approved Only</option>
              <option value="REJECTED">Rejected Only</option>
            </select>
          </div>
        </div>
      )}

      {/* Leave Requests Register Table */}
      <div className="card overflow-x-auto">
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.75rem' }}>Request ID</th>
              {isAdmin && <th style={{ padding: '0.75rem' }}>Employee</th>}
              <th style={{ padding: '0.75rem' }}>Type</th>
              <th style={{ padding: '0.75rem' }}>Duration</th>
              <th style={{ padding: '0.75rem' }}>Days</th>
              <th style={{ padding: '0.75rem' }}>Reason</th>
              <th style={{ padding: '0.75rem' }}>Status</th>
              {isAdmin && <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {requests.map(req => (
              <tr key={req.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>{req.id}</td>
                {isAdmin && (
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>
                    {req.full_name || 'Employee'} <span className="text-xs text-muted">({req.emp_id})</span>
                  </td>
                )}
                <td style={{ padding: '0.75rem' }}>{req.type}</td>
                <td style={{ padding: '0.75rem' }}>{req.start_date} to {req.end_date}</td>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>{req.days} Day(s)</td>
                <td style={{ padding: '0.75rem' }}>{req.reason}</td>
                <td style={{ padding: '0.75rem' }}>
                  <span className={`badge ${req.status === 'APPROVED' ? 'badge-success' : req.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                    <span className="badge-dot"></span> {req.status}
                  </span>
                </td>
                {isAdmin && (
                  <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                    {req.status === 'PENDING' ? (
                      <div className="flex justify-end gap-2">
                        <button className="btn btn-primary btn-sm" onClick={() => handleApprove(req.id)}>
                          Approve
                        </button>
                        <button className="btn btn-outline btn-sm text-red-600" onClick={() => handleReject(req.id)}>
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-muted">{req.admin_comment || 'Processed'}</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div className="modal-backdrop active">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title"><Plus className="w-5 h-5 text-emerald-700" /> Apply for Leave</h3>
              <button className="modal-close" onClick={() => setShowApplyModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleApplySubmit}>
              <div className="modal-body space-y-4">
                <div className="form-group">
                  <label className="form-label">Leave Type *</label>
                  <select className="form-control" value={applyForm.type} onChange={(e) => setApplyForm({...applyForm, type: e.target.value})}>
                    <option value="Paid Leave">Paid Leave</option>
                    <option value="Sick Leave">Sick Leave</option>
                    <option value="Casual Leave">Casual Leave</option>
                  </select>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input type="date" className="form-control" value={applyForm.startDate} onChange={(e) => setApplyForm({...applyForm, startDate: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date *</label>
                    <input type="date" className="form-control" value={applyForm.endDate} onChange={(e) => setApplyForm({...applyForm, endDate: e.target.value})} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Reason *</label>
                  <textarea className="form-control" value={applyForm.reason} onChange={(e) => setApplyForm({...applyForm, reason: e.target.value})} placeholder="Detailed reason for leave..." required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowApplyModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit Leave Application</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
