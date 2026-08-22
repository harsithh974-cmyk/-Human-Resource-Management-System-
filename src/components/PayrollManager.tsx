/* ==========================================================================
   NEXTFUTURE HRMS - Payroll & Salary Manager
   Clean, Elegant White Theme with Spaced Component Breakdown & Tax Ledger
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { Payroll } from '../types';
import { Wallet, Download, Plus, FileText, CheckCircle, ShieldCheck, CreditCard } from 'lucide-react';

interface PayrollManagerProps {
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

export const PayrollManager: React.FC<PayrollManagerProps> = ({ onShowToast }) => {
  const { role, employee } = useAuth();
  const isAdmin = role === 'ADMIN';

  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [showGenModal, setShowGenModal] = useState(false);

  // Generate Payroll Form State
  const [genForm, setGenForm] = useState({
    employeeId: 'EMP001',
    payPeriod: 'October 2026',
    basicSalary: 48000,
    allowances: 39000,
    deductions: 4000
  });

  useEffect(() => {
    fetchPayroll();
  }, []);

  const fetchPayroll = async () => {
    const endpoint = isAdmin ? '/payroll/all' : '/payroll/my';
    const res = await apiRequest(endpoint);

    if (res.success) {
      setPayrolls(res.payrolls || []);
    }
  };

  const handleGenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest('/payroll', 'POST', {
      employeeId: genForm.employeeId,
      month: genForm.payPeriod,
      year: 2026,
      basicSalary: genForm.basicSalary,
      allowances: genForm.allowances,
      deductions: genForm.deductions,
      payPeriod: genForm.payPeriod
    });

    if (res.success) {
      onShowToast('Payroll Generated', res.message, 'success');
      setShowGenModal(false);
      fetchPayroll();
    } else {
      onShowToast('Generation Failed', res.error || 'Failed to generate payroll.', 'error');
    }
  };

  const netPayDisplay = employee?.net_salary || 84800;

  return (
    <div className="space-y-6">
      
      {/* Top Bar Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">My Payroll & Compensation</h1>
          <p className="text-slate-500 text-sm mt-1">Monthly salary breakdown, tax slips, and disbursement ledger</p>
        </div>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowGenModal(true)}>
              <Plus className="w-4 h-4" /> Generate Payroll
            </button>
          )}
        </div>
      </div>

      {/* Clean White Salary Hero Card */}
      <div className="card" style={{ borderLeft: '6px solid #2563eb', padding: '1.75rem', backgroundColor: '#ffffff', borderRadius: '16px' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="badge badge-success">
              <CheckCircle className="w-3.5 h-3.5 inline mr-1" /> Verified Salary Disbursement
            </span>
          </div>
          <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
            <CreditCard className="w-4 h-4 text-slate-400 inline" />
            HDFC Bank (Chennai Main Branch) • A/C: ••••• 4092
          </div>
        </div>

        <div className="my-4">
          <div className="text-xs uppercase tracking-wider text-slate-500 font-bold">August 2026 Projected Net Pay</div>
          <div className="text-4xl font-extrabold text-slate-900 mt-1">₹{netPayDisplay.toLocaleString()}.00</div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <div className="text-sm text-slate-600 font-medium">
            Next Disbursement Date: <strong className="text-slate-900 font-bold">31 August 2026</strong>
          </div>

          <button 
            className="btn btn-primary btn-sm"
            onClick={() => onShowToast('Download', 'Downloading August 2026 Salary Statement...', 'success')}
          >
            <Download className="w-4 h-4" /> Download Salary Statement
          </button>
        </div>
      </div>

      {/* Side-by-Side Breakdown & Tax Filing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2-Cols: Monthly Salary Component Breakdown */}
        <div className="card lg:col-span-2">
          <div className="card-header pb-3 border-b mb-3">
            <div className="card-title text-base font-bold text-slate-900">
              <Wallet className="w-5 h-5 text-blue-600 inline" />
              Monthly Salary Component Breakdown
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="text-slate-600 font-medium">Basic Pay</span>
              <span className="font-bold text-slate-900">₹48,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="text-slate-600 font-medium">House Rent Allowance (HRA)</span>
              <span className="font-bold text-slate-900">₹24,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="text-slate-600 font-medium">Special Allowance & Conveyance</span>
              <span className="font-bold text-slate-900">₹15,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' }}>
              <span className="text-slate-600 font-medium">Medical Reimbursement</span>
              <span className="font-bold text-slate-900">₹5,000.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9', color: '#dc2626' }}>
              <span className="font-medium">Provident Fund (EPF Share)</span>
              <span className="font-bold">-₹3,800.00</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', color: '#dc2626' }}>
              <span className="font-medium">Professional Tax (Tamil Nadu)</span>
              <span className="font-bold">-₹200.00</span>
            </div>
          </div>
        </div>

        {/* Right 1-Col: Statutory & Tax Filing */}
        <div className="card">
          <div className="card-header pb-3 border-b mb-3">
            <div className="card-title text-base font-bold text-slate-900">
              <ShieldCheck className="w-5 h-5 text-blue-600 inline" />
              Statutory & Tax Filing
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="text-slate-500 font-medium text-sm">PAN Card</span>
              <span className="font-bold text-slate-900 text-sm">ABCDE1234F</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="text-slate-500 font-medium text-sm">UAN Number</span>
              <span className="font-bold text-slate-900 text-sm">100928472918</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="text-slate-500 font-medium text-sm">Tax Regime</span>
              <span className="font-bold text-slate-900 text-sm">New Regime (FY 26-27)</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="text-slate-500 font-medium text-sm">Form 16</span>
              <span className="badge badge-success">
                <CheckCircle className="w-3 h-3 inline mr-1" /> Available
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Issued Payslips History Table */}
      <div className="card overflow-x-auto">
        <div className="card-title mb-4"><FileText className="w-5 h-5 text-blue-600 inline mr-2" /> Issued Payslips History</div>
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.85rem' }}>Month / Year</th>
              {isAdmin && <th style={{ padding: '0.85rem' }}>Employee</th>}
              <th style={{ padding: '0.85rem' }}>Basic</th>
              <th style={{ padding: '0.85rem' }}>Allowances</th>
              <th style={{ padding: '0.85rem' }}>Deductions</th>
              <th style={{ padding: '0.85rem' }}>Net Payout</th>
              <th style={{ padding: '0.85rem' }}>Status</th>
              <th style={{ padding: '0.85rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map(pay => (
              <tr key={pay.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '0.85rem', fontWeight: 700 }}>{pay.month} {pay.year}</td>
                {isAdmin && (
                  <td style={{ padding: '0.85rem', fontWeight: 600 }}>
                    {pay.full_name || 'Employee'} <span className="text-xs text-muted">({pay.emp_id})</span>
                  </td>
                )}
                <td style={{ padding: '0.85rem' }}>₹{pay.basic_salary.toLocaleString()}</td>
                <td style={{ padding: '0.85rem', color: 'var(--success)' }}>+₹{pay.allowances.toLocaleString()}</td>
                <td style={{ padding: '0.85rem', color: 'var(--danger)' }}>-₹{pay.deductions.toLocaleString()}</td>
                <td style={{ padding: '0.85rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                  ₹{pay.net_salary.toLocaleString()}
                </td>
                <td style={{ padding: '0.85rem' }}>
                  <span className="badge badge-success"><span className="badge-dot"></span> {pay.payment_status}</span>
                </td>
                <td style={{ padding: '0.85rem', textAlign: 'right' }}>
                  <div className="flex justify-end gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => onShowToast('Download', `Downloading ${pay.month} ${pay.year} payslip...`, 'success')}>
                      <Download className="w-4 h-4" /> Statement
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Generate Payroll Modal */}
      {showGenModal && (
        <div className="modal-backdrop active">
          <div className="modal-content" style={{ maxWidth: '500px', padding: '2rem', borderRadius: '20px' }}>
            <div className="modal-header" style={{ marginBottom: '1.25rem' }}>
              <h3 className="modal-title" style={{ fontSize: '1.4rem', fontWeight: 800 }}>Generate Payroll</h3>
              <button className="modal-close" onClick={() => setShowGenModal(false)}>&times;</button>
            </div>

            <form onSubmit={handleGenSubmit}>
              <div className="space-y-4">
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Employee ID *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. EMP001" 
                    value={genForm.employeeId} 
                    onChange={(e) => setGenForm({...genForm, employeeId: e.target.value})} 
                    required 
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600 }}>Pay Period *</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. October 2026" 
                    value={genForm.payPeriod} 
                    onChange={(e) => setGenForm({...genForm, payPeriod: e.target.value})} 
                    required 
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Basic Salary *</label>
                    <input 
                      type="number" 
                      className="form-control text-xs" 
                      value={genForm.basicSalary} 
                      onChange={(e) => setGenForm({...genForm, basicSalary: parseFloat(e.target.value) || 0})} 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Allowances</label>
                    <input 
                      type="number" 
                      className="form-control text-xs" 
                      value={genForm.allowances} 
                      onChange={(e) => setGenForm({...genForm, allowances: parseFloat(e.target.value) || 0})} 
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Deductions</label>
                    <input 
                      type="number" 
                      className="form-control text-xs" 
                      value={genForm.deductions} 
                      onChange={(e) => setGenForm({...genForm, deductions: parseFloat(e.target.value) || 0})} 
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button type="button" className="btn btn-outline" style={{ borderRadius: '10px', minWidth: '100px' }} onClick={() => setShowGenModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '10px', minWidth: '150px' }}>
                  Generate Payroll
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
