import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const LoginPage = () => {
  const { login, isAuthenticated, loading, error, clearError } = useAuth();
  const { setLoading, showError, showSuccess } = useNotification();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/contacts';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, location, navigate]);

  useEffect(() => {
    if (error) {
      showError(error);
      clearError();
    }
  }, [error, showError, clearError]);

  const validateForm = () => {
    const errors = {};
    
    if (!emailOrPhone) {
      errors.emailOrPhone = 'Please enter your email or phone number';
    } else {
      const isEmail = emailOrPhone.includes('@');
      const isPhone = /^\+?\d{7,15}$/.test(emailOrPhone);
      if (!isEmail && !isPhone) {
        errors.emailOrPhone = 'Please enter a valid email or phone number';
      }
    }
    
    if (!password) {
      errors.password = 'Please enter your password';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    const result = await login(emailOrPhone, password);
    setLoading(false);
    
    if (result.success) {
      showSuccess('Logged in successfully');
    } else {
      showError(result.error || 'Login failed');
    }
  };

  return (
    <div className="container" style={{ maxWidth: 420, paddingTop: '10vh' }}>
      <div style={{ background: 'white', padding: '2rem', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}>
        <h1 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Welcome back</h1>
        <p style={{ marginBottom: '2rem', color: 'var(--text-secondary)' }}>Login to your account</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email or Phone Number</label>
            <input
              type="text"
              className="form-input"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="you@example.com or +1234567890"
            />
            {formErrors.emailOrPhone && (
              <div className="error-message">{formErrors.emailOrPhone}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {formErrors.password && (
              <div className="error-message">{formErrors.password}</div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Link to="/forgot-password" style={{ color: 'var(--accent-primary)', fontSize: 14 }}>
              Forgot password?
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14 }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--accent-primary)' }}>Sign up</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
