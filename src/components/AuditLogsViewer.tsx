/* ==========================================================================
   DAYFLOW HRMS - Audit Logs Component
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { AuditLog } from '../types';
import { ShieldCheck, Clock, User } from 'lucide-react';

export const AuditLogsViewer: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    const res = await apiRequest('/audit-logs');
    if (res.success && res.logs) {
      setLogs(res.logs);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Security Audit Trail</h1>
          <p className="text-slate-500 text-sm mt-1">Audit log of system actions, logins, check-ins, and leave approvals.</p>
        </div>
      </div>

      <div className="card overflow-x-auto">
        <div className="card-title mb-4"><ShieldCheck className="w-5 h-5 text-emerald-700" /> Audit Log History</div>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.75rem' }}>Timestamp</th>
              <th style={{ padding: '0.75rem' }}>User Email</th>
              <th style={{ padding: '0.75rem' }}>Action</th>
              <th style={{ padding: '0.75rem' }}>Entity</th>
              <th style={{ padding: '0.75rem' }}>Metadata</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{log.timestamp}</td>
                <td style={{ padding: '0.75rem', fontWeight: 600 }}>{log.user_email || 'System'}</td>
                <td style={{ padding: '0.75rem' }}>
                  <span className="badge badge-info"><span className="badge-dot"></span> {log.action}</span>
                </td>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>{log.entity}</td>
                <td style={{ padding: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{log.metadata || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
