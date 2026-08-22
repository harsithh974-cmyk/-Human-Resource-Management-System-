/* ==========================================================================
   DAYFLOW HRMS - Employee Management Component (Admin CRUD & Search)
   Full Data Entry, Browser File Upload with Auto-Resizing & Profile Sync
   ========================================================================== */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { Employee } from '../types';
import { Search, Plus, Edit, Trash2, Upload } from 'lucide-react';

interface EmployeeManagementProps {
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

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ onShowToast }) => {
  const { refreshUser } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modal Controls
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);

  // Comprehensive Employee Form State
  const [formData, setFormData] = useState({
    empId: '',
    fullName: '',
    email: '',
    phone: '+91 98765 43210',
    dob: '1996-05-15',
    gender: 'Male',
    address: 'Chennai, Tamil Nadu, India',
    profilePicture: PRESET_AVATARS[0],
    profile_picture: PRESET_AVATARS[0],
    departmentId: 'dept-01',
    designation: 'Software Developer',
    joiningDate: '2025-06-01',
    reportingManager: 'Senior HR Admin',
    basicSalary: 30000,
    allowances: 18000,
    deductions: 3000
  });

  useEffect(() => {
    fetchEmployees();
  }, [search, department, status]);

  const fetchEmployees = async () => {
    setIsLoading(true);
    let query = `/employees?search=${encodeURIComponent(search)}`;
    if (department) query += `&department=${encodeURIComponent(department)}`;
    if (status) query += `&status=${encodeURIComponent(status)}`;

    const res = await apiRequest(query);
    if (res.success && res.employees) {
      setEmployees(res.employees);
    }
    setIsLoading(false);
  };

  // Select Preset Avatar
  const handleSelectAvatar = (url: string) => {
    setFormData(prev => ({
      ...prev,
      profilePicture: url,
      profile_picture: url
    }));
  };

  // Browser Local File Picker Handler with Auto Resizing
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        if (event.target?.result) {
          const rawDataUrl = event.target.result as string;
          const compressed = await compressAndResizeImage(rawDataUrl, 400, 0.85);
          setFormData(prev => ({
            ...prev,
            profilePicture: compressed,
            profile_picture: compressed
          }));
          onShowToast('Image Optimized', 'Profile photo compressed and ready for save.', 'info');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPhoto = await compressAndResizeImage(formData.profilePicture, 400, 0.85);
    const payload = {
      ...formData,
      profilePicture: finalPhoto,
      profile_picture: finalPhoto
    };

    const res = await apiRequest('/employees', 'POST', payload);
    if (res.success) {
      onShowToast('Employee Registered', res.message, 'success');
      setShowAddModal(false);
      await fetchEmployees();
      await refreshUser();
    } else {
      onShowToast('Registration Failed', res.error || 'Failed to create employee.', 'error');
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp) return;

    const finalPhoto = await compressAndResizeImage(formData.profilePicture, 400, 0.85);
    const payload = {
      ...formData,
      profilePicture: finalPhoto,
      profile_picture: finalPhoto
    };

    const res = await apiRequest(`/employees/${selectedEmp.id}`, 'PUT', payload);
    if (res.success) {
      onShowToast('Profile Updated', 'Employee profile photo and details saved successfully.', 'success');
      setShowEditModal(false);
      await fetchEmployees();
      await refreshUser();
    } else {
      onShowToast('Update Failed', res.error || 'Failed to update profile.', 'error');
    }
  };

  const handleDeactivate = async (emp: Employee) => {
    if (!window.confirm(`Deactivate employee ${emp.full_name} (${emp.emp_id})?`)) return;

    const res = await apiRequest(`/employees/${emp.id}`, 'DELETE');
    if (res.success) {
      onShowToast('Employee Deactivated', res.message, 'success');
      fetchEmployees();
    } else {
      onShowToast('Action Failed', res.error || 'Failed to deactivate employee.', 'error');
    }
  };

  const openAddModal = () => {
    const nextNum = employees.length + 1;
    const nextId = `EMP${nextNum < 10 ? '00' : '0'}${nextNum}`;
    const defaultPic = PRESET_AVATARS[nextNum % PRESET_AVATARS.length];

    setFormData({
      empId: nextId,
      fullName: '',
      email: '',
      phone: '+91 98765 43210',
      dob: '1996-05-15',
      gender: 'Male',
      address: 'Chennai, Tamil Nadu, India',
      profilePicture: defaultPic,
      profile_picture: defaultPic,
      departmentId: 'dept-01',
      designation: 'Software Developer',
      joiningDate: new Date().toISOString().split('T')[0],
      reportingManager: 'Senior HR Admin',
      basicSalary: 30000,
      allowances: 18000,
      deductions: 3000
    });
    setShowAddModal(true);
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmp(emp);
    const pic = emp.profile_picture || PRESET_AVATARS[0];
    setFormData({
      empId: emp.emp_id,
      fullName: emp.full_name,
      email: emp.email,
      phone: emp.phone,
      dob: emp.dob,
      gender: emp.gender || 'Male',
      address: emp.address,
      profilePicture: pic,
      profile_picture: pic,
      departmentId: emp.department_id,
      designation: emp.designation,
      joiningDate: emp.joining_date,
      reportingManager: emp.reporting_manager || 'Senior HR Admin',
      basicSalary: emp.basic_salary,
      allowances: emp.allowances,
      deductions: emp.deductions
    });
    setShowEditModal(true);
  };

  const calculatedNet = (parseFloat(formData.basicSalary as any) || 0) + (parseFloat(formData.allowances as any) || 0) - (parseFloat(formData.deductions as any) || 0);

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Admin Employee Directory & Profiles</h1>
          <p className="text-slate-500 text-sm mt-1">Manage workforce records, upload profile photos, and edit designations/salaries.</p>
        </div>

        <button className="btn btn-primary" onClick={openAddModal}>
          <Plus className="w-4 h-4" /> Add New Employee
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="card flex flex-wrap gap-4 items-center justify-between">
        <div className="topbar-search" style={{ width: '320px' }}>
          <Search className="search-icon w-4 h-4" />
          <input
            type="text"
            placeholder="Search by name, ID, designation, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-3">
          <select className="form-control text-xs" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All Departments</option>
            <option value="Information Technology">Information Technology</option>
            <option value="Human Resources">Human Resources</option>
            <option value="Sales & Marketing">Sales & Marketing</option>
            <option value="Finance & Accounting">Finance & Accounting</option>
          </select>

          <select className="form-control text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Employees Table */}
      <div className="card overflow-x-auto">
        <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)' }}>
              <th style={{ padding: '0.75rem' }}>Profile</th>
              <th style={{ padding: '0.75rem' }}>Employee ID</th>
              <th style={{ padding: '0.75rem' }}>Department</th>
              <th style={{ padding: '0.75rem' }}>Designation</th>
              <th style={{ padding: '0.75rem' }}>Net Salary</th>
              <th style={{ padding: '0.75rem' }}>Status</th>
              <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 600 }}>
                  <div className="flex items-center gap-3">
                    <img src={emp.profile_picture || PRESET_AVATARS[0]} className="user-avatar-sm" alt={emp.full_name} />
                    <div>
                      <div>{emp.full_name}</div>
                      <div className="text-muted text-xs font-normal">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '0.75rem', fontWeight: 700 }}>{emp.emp_id}</td>
                <td style={{ padding: '0.75rem' }}>{emp.department_name || 'Information Technology'}</td>
                <td style={{ padding: '0.75rem' }}>{emp.designation}</td>
                <td style={{ padding: '0.75rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                  ₹{(emp.net_salary || 45000).toLocaleString()}
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <span className={`badge ${emp.employment_status === 'Active' ? 'badge-success' : 'badge-danger'}`}>
                    <span className="badge-dot"></span> {emp.employment_status}
                  </span>
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                  <div className="flex items-center justify-end gap-2">
                    <button className="btn btn-outline btn-sm" onClick={() => openEditModal(emp)} title="Edit Employee">
                      <Edit className="w-4 h-4 text-emerald-700" />
                    </button>
                    {emp.employment_status === 'Active' && (
                      <button className="btn btn-outline btn-sm text-red-600" onClick={() => handleDeactivate(emp)} title="Deactivate">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <div className="modal-backdrop active">
          <div className="modal-content" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h3 className="modal-title"><Plus className="w-5 h-5 text-emerald-700" /> Add New Employee Record</h3>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddSubmit}>
              <div className="modal-body space-y-4">
                
                {/* Local File Picker & Preset Avatars */}
                <div className="p-3 bg-slate-50 border rounded-lg space-y-3">
                  <div className="flex items-center gap-4">
                    <img src={formData.profilePicture} className="w-16 h-16 rounded-full object-cover border-2 border-emerald-600 shadow" alt="Preview" />
                    <div className="flex-1 space-y-2">
                      <label className="form-label text-xs font-bold flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5 text-emerald-700 inline" /> Upload Profile Photo from Device
                      </label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-control text-xs p-1"
                        onChange={handleImageFileChange}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500 font-semibold mb-1">Or choose a preset SaaS avatar:</div>
                    <div className="flex gap-2 overflow-x-auto py-1">
                      {PRESET_AVATARS.map((url, idx) => (
                        <img 
                          key={idx}
                          src={url} 
                          className={`w-8 h-8 rounded-full cursor-pointer border-2 ${formData.profilePicture === url ? 'border-emerald-600 scale-110' : 'border-transparent opacity-70'}`}
                          onClick={() => handleSelectAvatar(url)}
                          alt="Preset"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Employee ID *</label>
                    <input type="text" className="form-control" value={formData.empId} onChange={(e) => setFormData({...formData, empId: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Full Name *</label>
                    <input type="text" className="form-control" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} required />
                  </div>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input type="email" className="form-control" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="text" className="form-control" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required />
                  </div>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <select className="form-control" value={formData.departmentId} onChange={(e) => setFormData({...formData, departmentId: e.target.value})}>
                      <option value="dept-01">Information Technology (IT)</option>
                      <option value="dept-02">Human Resources (HR)</option>
                      <option value="dept-03">Sales & Marketing (MKT)</option>
                      <option value="dept-04">Finance & Accounting (FIN)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation *</label>
                    <input type="text" className="form-control" value={formData.designation} onChange={(e) => setFormData({...formData, designation: e.target.value})} required />
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg space-y-3">
                  <div className="text-xs font-bold text-emerald-900 uppercase">Salary Structure Calculation</div>
                  <div className="info-display-grid">
                    <div className="form-group">
                      <label className="form-label text-xs">Basic Salary (₹)</label>
                      <input type="number" className="form-control text-xs" value={formData.basicSalary} onChange={(e) => setFormData({...formData, basicSalary: parseFloat(e.target.value) || 0})} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-xs">Allowances (₹)</label>
                      <input type="number" className="form-control text-xs" value={formData.allowances} onChange={(e) => setFormData({...formData, allowances: parseFloat(e.target.value) || 0})} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-xs">Deductions (₹)</label>
                      <input type="number" className="form-control text-xs" value={formData.deductions} onChange={(e) => setFormData({...formData, deductions: parseFloat(e.target.value) || 0})} required />
                    </div>
                    <div>
                      <div className="form-label text-xs">Net Monthly Payout</div>
                      <div className="text-lg font-extrabold text-emerald-900 mt-1">₹{calculatedNet.toLocaleString()}</div>
                    </div>
                  </div>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Employee Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEditModal && selectedEmp && (
        <div className="modal-backdrop active">
          <div className="modal-content" style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h3 className="modal-title"><Edit className="w-5 h-5 text-emerald-700" /> Edit Employee Details & Avatar</h3>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="modal-body space-y-4">
                
                {/* Local File Picker & Preset Avatars */}
                <div className="p-3 bg-slate-50 border rounded-lg space-y-3">
                  <div className="flex items-center gap-4">
                    <img src={formData.profilePicture} className="w-16 h-16 rounded-full object-cover border-2 border-emerald-600 shadow" alt="Preview" />
                    <div className="flex-1 space-y-2">
                      <label className="form-label text-xs font-bold flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5 text-emerald-700 inline" /> Upload New Photo from Device
                      </label>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="form-control text-xs p-1"
                        onChange={handleImageFileChange}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-slate-500 font-semibold mb-1">Or choose a preset SaaS avatar:</div>
                    <div className="flex gap-2 overflow-x-auto py-1">
                      {PRESET_AVATARS.map((url, idx) => (
                        <img 
                          key={idx}
                          src={url} 
                          className={`w-8 h-8 rounded-full cursor-pointer border-2 ${formData.profilePicture === url ? 'border-emerald-600 scale-110' : 'border-transparent opacity-70'}`}
                          onClick={() => handleSelectAvatar(url)}
                          alt="Preset"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input type="text" className="form-control" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Designation</label>
                    <input type="text" className="form-control" value={formData.designation} onChange={(e) => setFormData({...formData, designation: e.target.value})} required />
                  </div>
                </div>

                <div className="info-display-grid">
                  <div className="form-group">
                    <label className="form-label">Basic Salary (₹)</label>
                    <input type="number" className="form-control" value={formData.basicSalary} onChange={(e) => setFormData({...formData, basicSalary: parseFloat(e.target.value) || 0})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Allowances (₹)</label>
                    <input type="number" className="form-control" value={formData.allowances} onChange={(e) => setFormData({...formData, allowances: parseFloat(e.target.value) || 0})} required />
                  </div>
                </div>

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowEditModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Profile Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
