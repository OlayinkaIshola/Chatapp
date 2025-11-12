import React, { useEffect, useState } from 'react';
import { API_BASE } from '../utils/config';

const OnlineUsersPanel = ({ onSelectUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/users/online`);
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    const id = setInterval(fetchUsers, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ color: 'var(--text-light)', marginBottom: 8, fontWeight: 600 }}>Online Users</div>
      {loading ? (
        <div style={{ color: 'var(--text-light)', fontSize: 12 }}>Loading...</div>
      ) : users.length === 0 ? (
        <div style={{ color: 'var(--text-light)', fontSize: 12 }}>No users online</div>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {users.map(u => (
            <li key={u.userId} className="contact-item" onClick={() => onSelectUser?.(u)}>
              <div className="contact-avatar">{(u.name || u.userId).charAt(0).toUpperCase()}</div>
              <div className="contact-info">
                <div className="contact-name">{u.name || `User ${u.userId.slice(-4)}`}</div>
                <div className="contact-last-message">{u.userId}</div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default OnlineUsersPanel;
