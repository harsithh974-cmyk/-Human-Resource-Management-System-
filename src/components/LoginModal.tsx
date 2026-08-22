/* ==========================================================================
   STAFFSPHERE HRMS - Production Login Screen Component
   Exact Match to User Reference Design (Deep Royal Blue Theme, No Create Account)
   ========================================================================== */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Shield, UserCheck, CheckCircle2, AlertCircle } from 'lucide-react';

interface LoginModalProps {
  onShowToast: (title: string, message: string, type: 'success' | 'error' | 'info') => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginModal: React.FC<LoginModalProps> = ({ onShowToast }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setLoginError('Please enter your email address.');
      return;
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      setLoginError('Invalid email format. E.g. user@staffsphere.com');
      return;
    }

    if (!password) {
      setLoginError('Please enter your password.');
      return;
    }

    setIsLoading(true);
    const res = await login(cleanEmail, password);
    setIsLoading(false);

    if (res.success) {
      setLoginSuccess(true);
      onShowToast('Welcome to StaffSphere', 'Logged in successfully to HRMS session.', 'success');
    } else {
      const errMessage = res.error || 'Invalid email address or password.';
      setLoginError(errMessage);
      onShowToast('Authentication Failed', errMessage, 'error');
    }
  };

  // Fills inputs only - does NOT submit automatically
  const handleFillAdminCredentials = () => {
    setLoginError(null);
    setEmail('admin@dayflow.com');
    setPassword('Admin@123');
    onShowToast('Credentials Loaded', 'Admin email and password populated into form.', 'info');
  };

  // Fills inputs only - does NOT submit automatically
  const handleFillEmployeeCredentials = () => {
    setLoginError(null);
    setEmail('harsith@dayflow.com');
    setPassword('Employee@123');
    onShowToast('Credentials Loaded', 'Employee email and password populated into form.', 'info');
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      width: '100vw',
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      background: 'linear-gradient(135deg, #0b2265 0%, #1d4ed8 50%, #1e1b4b 100%)', 
      padding: '1.5rem' 
    }}>
      <div style={{ 
        maxWidth: '450px', 
        width: '100%', 
        backgroundColor: '#ffffff', 
        borderRadius: '24px', 
        padding: '2.5rem 2.25rem', 
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4)' 
      }}>
        
        {/* Header - Matching Reference Image */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#2563eb', letterSpacing: '-1px', lineHeight: 1 }}>
            StaffSphere
          </h1>
          <p style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600, marginTop: '6px' }}>
            Human Resource Management System
          </p>
          
          <div style={{ marginTop: '1.25rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
              Welcome Back 👋
            </h2>
            <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '2px' }}>
              Login to your account
            </p>
          </div>
        </div>

        {/* Demo Credentials Helper Bar */}
        <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '0.75rem', marginBottom: '1.25rem', textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1e40af', marginBottom: '6px' }}>⚡ Fill Demo Credentials</div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              type="button"
              style={{ flex: 1, padding: '0.4rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, borderRadius: '8px', border: '1px solid #93c5fd', backgroundColor: '#ffffff', color: '#1d4ed8', cursor: 'pointer' }}
              onClick={handleFillAdminCredentials}
              disabled={isLoading}
            >
              <Shield style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px' }} /> Admin / HR
            </button>
            <button 
              type="button"
              style={{ flex: 1, padding: '0.4rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, borderRadius: '8px', border: '1px solid #93c5fd', backgroundColor: '#ffffff', color: '#1d4ed8', cursor: 'pointer' }}
              onClick={handleFillEmployeeCredentials}
              disabled={isLoading}
            >
              <UserCheck style={{ width: '12px', height: '12px', display: 'inline', marginRight: '4px' }} /> Employee (Harsith)
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {loginError && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '0.75rem', borderRadius: '12px', fontSize: '0.825rem', fontWeight: 600, marginBottom: '1rem' }}>
            <AlertCircle style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span>{loginError}</span>
          </div>
        )}

        {/* Success Alert */}
        {loginSuccess && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', color: '#16a34a', padding: '0.75rem', borderRadius: '12px', fontSize: '0.875rem', fontWeight: 700, marginBottom: '1rem' }}>
            <CheckCircle2 style={{ width: '18px', height: '18px' }} />
            <span>Login successful!</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                placeholder="emp123@gmail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.5rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.9rem',
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
              <Mail style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#94a3b8' }} />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.825rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (loginError) setLoginError(null);
                }}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.5rem',
                  borderRadius: '10px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.9rem',
                  color: '#0f172a',
                  outline: 'none'
                }}
              />
              <Lock style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '16px', height: '16px', color: '#94a3b8' }} />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            style={{ 
              width: '100%', 
              padding: '0.85rem', 
              borderRadius: '12px', 
              backgroundColor: '#2563eb', 
              color: '#ffffff', 
              fontWeight: 700, 
              fontSize: '1rem', 
              border: 'none', 
              cursor: 'pointer',
              boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.4)',
              marginTop: '0.5rem'
            }}
          >
            {isLoading ? 'Signing In...' : 'Login'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
          StaffSphere Enterprise HRMS • Version 2.4
        </div>
      </div>
    </div>
  );
};
