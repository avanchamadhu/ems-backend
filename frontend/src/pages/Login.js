import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FaBuilding, FaEye, FaEyeSlash, FaLock, FaUser } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { login, forgotPassword } from '../services/authService';

const Login = () => {
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const { login: authLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const res = await login(form);
      const user = res.data.data;
      authLogin(user);
      toast.success(`Welcome back, ${user.username}!`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail) { toast.error('Please enter your email'); return; }
    setLoading(true);
    try {
      await forgotPassword(forgotEmail);
      toast.success('Temporary password sent to your email!');
      setForgotMode(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-icon"><FaBuilding /></div>
          <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: 4 }}>EMS Portal</h3>
          <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
            Employee Recruitment & Onboarding System
          </p>
        </div>

        {!forgotMode ? (
          <>
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Username</label>
                <div style={{ position: 'relative' }}>
                  <FaUser style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter username"
                    style={{ paddingLeft: 36 }}
                    value={form.username}
                    onChange={e => setForm({ ...form, username: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <FaLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="form-control"
                    placeholder="Enter password"
                    style={{ paddingLeft: 36, paddingRight: 36 }}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                  />
                  <span
                    onClick={() => setShowPwd(!showPwd)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: '#9ca3af' }}
                  >
                    {showPwd ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
              </div>
              <button
                type="submit"
                className="btn btn-primary w-100"
                style={{ padding: '10px', fontWeight: 600, fontSize: '0.9rem' }}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                className="btn btn-link btn-sm"
                style={{ color: '#4f8ef7', textDecoration: 'none', fontSize: '0.82rem' }}
                onClick={() => setForgotMode(true)}
              >
                Forgot Password?
              </button>
            </div>

            <div style={{
              background: '#f8fafc', borderRadius: 8, padding: '12px 16px',
              marginTop: 20, fontSize: '0.78rem', color: '#6b7280'
            }}>
              <strong style={{ color: '#374151', display: 'block', marginBottom: 6 }}>
                Demo Credentials:
              </strong>
              <div>Admin: <code>admin</code> / <code>admin123</code></div>
              <div>Recruiter: <code>recruiter</code> / <code>recruiter123</code></div>
              <div>HR Manager: <code>hr.manager</code> / <code>hr123</code></div>
              <div>Interviewer: <code>john.doe</code> / <code>int123</code></div>
              <div>Offer Manager: <code>offer.mgr</code> / <code>offer123</code></div>
            </div>
          </>
        ) : (
          <form onSubmit={handleForgotPassword}>
            <h5 style={{ fontWeight: 600, marginBottom: 8 }}>Reset Password</h5>
            <p style={{ color: '#6b7280', fontSize: '0.83rem', marginBottom: 20 }}>
              Enter your registered email to receive a temporary password.
            </p>
            <div className="mb-4">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="Enter your email"
                value={forgotEmail}
                onChange={e => setForgotEmail(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? 'Sending...' : 'Send Temporary Password'}
            </button>
            <button
              type="button"
              className="btn btn-link w-100 mt-2"
              style={{ color: '#6b7280', textDecoration: 'none', fontSize: '0.85rem' }}
              onClick={() => setForgotMode(false)}
            >
              Back to Login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
