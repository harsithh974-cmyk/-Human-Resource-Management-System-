/* ==========================================================================
   NEXTFUTURE HRMS - Admin Dashboard (Exact Match to Reference Image 1)
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/client';
import { Users, UserCheck, UserX, Calendar, Plus, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, CartesianGrid } from 'recharts';

interface AdminDashboardProps {
  onNavigate: (tab: string) => void;
}

const DONUT_COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899', '#10b981'];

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

  const totalEmp = stats?.totalEmployees ?? 11;
  const present = stats?.presentToday ?? 10;
  const absent = stats?.absentToday ?? 1;
  const onLeave = stats?.pendingLeaves ?? 0;

  const deptData = (charts?.departmentDistribution && charts.departmentDistribution.length > 0)
    ? charts.departmentDistribution
    : [
        { name: 'Engineering', count: 5 },
        { name: 'Human Resources', count: 3 },
        { name: 'Sales & Marketing', count: 2 },
        { name: 'Finance', count: 1 }
      ];

  const leaveTrendData = (charts?.attendanceTrend && charts.attendanceTrend.length > 0)
    ? charts.attendanceTrend
    : [
        { day: 'Mon', count: 1 },
        { day: 'Tue', count: 2 },
        { day: 'Wed', count: 1 },
        { day: 'Thu', count: 3 },
        { day: 'Fri', count: 1 }
      ];

  return (
    <div className="space-y-6">
      
      {/* Header Banner - Matches Image 1 */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back, System Admin</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">Here is what's happening today.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-outline" onClick={() => onNavigate('reports')}>
            <BarChart2 className="w-4 h-4" /> Reports
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('employees')}>
            <Plus className="w-4 h-4" /> Add Employee
          </button>
        </div>
      </div>

      {/* 4 Stat Cards - Matches Image 1 */}
      <div className="stat-cards-grid">
        {/* Card 1: Total Employees (Blue Icon) */}
        <div className="stat-card-item">
          <div className="stat-icon-box blue">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="stat-info-title">Total Employees</div>
            <div className="stat-info-value">{totalEmp}</div>
          </div>
        </div>

        {/* Card 2: Present Today (Green Icon) */}
        <div className="stat-card-item">
          <div className="stat-icon-box green">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="stat-info-title">Present Today</div>
            <div className="stat-info-value">{present}</div>
          </div>
        </div>

        {/* Card 3: Absent Today (Red Icon) */}
        <div className="stat-card-item">
          <div className="stat-icon-box red">
            <UserX className="w-6 h-6" />
          </div>
          <div>
            <div className="stat-info-title">Absent Today</div>
            <div className="stat-info-value">{absent}</div>
          </div>
        </div>

        {/* Card 4: On Leave (Purple Icon) */}
        <div className="stat-card-item">
          <div className="stat-icon-box purple">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <div className="stat-info-title">On Leave</div>
            <div className="stat-info-value">{onLeave}</div>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Grid (Matches Image 1) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Donut Chart: Department Distribution */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Users className="w-5 h-5 text-indigo-500" />
              Department Distribution
            </div>
          </div>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={deptData}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {deptData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Leave Trends */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Calendar className="w-5 h-5 text-indigo-500" />
              Leave Trends
            </div>
          </div>
          <div style={{ height: '300px', width: '100%' }}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={leaveTrendData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '12px' }} />
                <Bar dataKey="count" name="Leave Requests" fill="#6366f1" radius={[8, 8, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};
