/* ==========================================================================
   DAYFLOW HRMS - Admin & HR Dashboard Component
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { Users, UserCheck, Clock, Wallet, Plus, BarChart2, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    const res = await apiRequest('/reports/analytics');
    if (res.success) {
      setStats(res.stats);
      setCharts(res.charts);
    }
    setIsLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Admin Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin & HR Management Portal</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time enterprise workforce analytics and operational control center.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-outline" onClick={() => onNavigate('reports')}>
            <BarChart2 className="w-4 h-4" /> Reports & Analytics
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('employees')}>
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        </div>
      </div>

      {/* Stat Summary Cards */}
      <div className="summary-grid">
        {/* Card 1: Total Employees */}
        <div className="summary-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Total Active Employees</div>
              <div className="summary-value">{stats?.totalEmployees || 11}</div>
            </div>
            <div className="summary-icon">
              <Users className="w-5 h-5 text-emerald-700" />
            </div>
          </div>
          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Departments:</span>
              <span className="meta-val">4 Active Units</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Headcount Growth:</span>
              <span className="meta-val text-emerald-600 font-bold">+18% YTD</span>
            </div>
          </div>
        </div>

        {/* Card 2: Attendance Today */}
        <div className="summary-card attendance-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Present Today</div>
              <div className="summary-value" style={{ color: 'var(--success)' }}>
                {stats?.presentToday || 10} / {stats?.totalEmployees || 11}
              </div>
            </div>
            <div className="summary-icon" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Attendance Rate:</span>
              <span className="meta-val font-bold text-emerald-600">91% Optimal</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Absent / Off:</span>
              <span className="meta-val text-amber-600">{stats?.absentToday || 1} Employee</span>
            </div>
          </div>
        </div>

        {/* Card 3: Pending Leave Approvals */}
        <div className="summary-card requests-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Pending Leave Approvals</div>
              <div className="summary-value" style={{ color: 'var(--warning)' }}>
                {stats?.pendingLeaves || 2} Requests
              </div>
            </div>
            <div className="summary-icon" style={{ backgroundColor: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Action Required:</span>
              <span className="meta-val text-amber-700 font-bold">Requires Review</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Approved Month:</span>
              <span className="meta-val">{stats?.approvedLeaves || 4} Approved</span>
            </div>
          </div>
        </div>

        {/* Card 4: Monthly Payroll Total */}
        <div className="summary-card salary-card">
          <div className="summary-card-top">
            <div>
              <div className="summary-card-title">Monthly Payroll Total</div>
              <div className="summary-value">₹{(stats?.payrollTotal || 460000).toLocaleString()}</div>
            </div>
            <div className="summary-icon">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="summary-meta-list">
            <div className="summary-meta-item">
              <span className="meta-label">Status:</span>
              <span className="meta-val text-emerald-600 font-bold">Disbursed (August)</span>
            </div>
            <div className="summary-meta-item">
              <span className="meta-label">Pay Period:</span>
              <span className="meta-val">Monthly Cycle</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Chart 1: Department Headcount Breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Users className="w-5 h-5 text-emerald-700" />
              Department Headcount Distribution
            </div>
          </div>
          <div className="h-64 w-full" style={{ minHeight: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.departmentDistribution || [
                { name: 'Information Technology', count: 4 },
                { name: 'Human Resources', count: 3 },
                { name: 'Sales & Marketing', count: 2 },
                { name: 'Finance & Accounting', count: 2 }
              ]}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Bar dataKey="count" fill="#047857" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Weekly Attendance Trend */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <TrendingUp className="w-5 h-5 text-emerald-700" />
              Weekly Attendance Trend
            </div>
          </div>
          <div className="h-64 w-full" style={{ minHeight: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.attendanceTrend || [
                { day: 'Mon', present: 10, absent: 1 },
                { day: 'Tue', present: 11, absent: 0 },
                { day: 'Wed', present: 9, absent: 2 },
                { day: 'Thu', present: 11, absent: 0 },
                { day: 'Fri', present: 10, absent: 1 }
              ]}>
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                <Area type="monotone" dataKey="present" stroke="#047857" fill="#d1fae5" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
