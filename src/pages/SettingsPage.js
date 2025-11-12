import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { applyTheme, getCurrentTheme } from '../utils/theme';

const SettingsPage = () => {
  const { logout } = useAuth();
  const { showSuccess } = useNotification();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [theme, setTheme] = useState(getCurrentTheme());
  const [privacySettings, setPrivacySettings] = useState({ blockList: [] });
  const [blockInput, setBlockInput] = useState('');

  const handleLogout = () => {
    logout();
    showSuccess('Logged out successfully');
  };

  return (
    <div className="container" style={{ maxWidth: 720, paddingTop: '6vh' }}>
      <div style={{ background: 'white', padding: '2rem', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}>
        <h1 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Settings</h1>

        <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 500 }}>Enable Notifications</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Get alerts for new messages and updates</div>
          </div>
          <label className="switch">
            <input type="checkbox" checked={notificationsEnabled} onChange={(e) => setNotificationsEnabled(e.target.checked)} />
            <span className="slider"></span>
          </label>
        </div>

        <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 500 }}>Dark Mode</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Use darker colors to reduce eye strain</div>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              checked={theme === 'dark'}
              onChange={(e) => {
                const next = e.target.checked ? 'dark' : 'light';
                setTheme(next);
                applyTheme(next);
              }}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="form-group">
          <div style={{ fontWeight: 500, marginBottom: 8 }}>Privacy</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 8 }}>Manage blocked users</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-input" placeholder="Enter email or phone" value={blockInput} onChange={(e) => setBlockInput(e.target.value)} />
            <button className="btn btn-secondary" onClick={() => {
              if (!blockInput.trim()) return;
              setPrivacySettings(prev => ({ ...prev, blockList: [...prev.blockList, blockInput.trim()] }));
              setBlockInput('');
            }}>Block</button>
          </div>

          {privacySettings.blockList.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 500, marginBottom: 8 }}>Blocked Users</div>
              <ul>
                {privacySettings.blockList.map((user, index) => (
                  <li key={index} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
                    <span>{user}</span>
                    <button className="btn btn-secondary" onClick={() => {
                      setPrivacySettings(prev => ({ ...prev, blockList: prev.blockList.filter((_, i) => i !== index) }));
                    }}>Unblock</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button className="btn btn-primary" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
