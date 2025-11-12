import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';

const ForgotPasswordPage = () => {
  const { showSuccess } = useNotification();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    showSuccess('Password reset instructions sent');
  };

  return (
    <div className="container" style={{ maxWidth: 480, paddingTop: '10vh' }}>
      <div style={{ background: 'white', padding: '2rem', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}>
        <h1 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Forgot Password</h1>
        <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
          Enter your email or phone number and we'll send you instructions to reset your password.
        </p>

        {sent ? (
          <div>
            <p>Check your inbox or messages for the reset link/code.</p>
            <Link to="/login" className="btn btn-primary" style={{ marginTop: 12 }}>Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email or Phone</label>
              <input
                type="text"
                className="form-input"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="you@example.com or +1234567890"
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link to="/login" style={{ color: 'var(--accent-primary)', fontSize: 14 }}>Back to login</Link>
              <button type="submit" className="btn btn-primary">Send Reset</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
