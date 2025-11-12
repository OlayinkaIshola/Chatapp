import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useContacts } from '../contexts/ContactsContext';
import { useAuth } from '../contexts/AuthContext';
import SearchBar from '../components/SearchBar';
import AddContactModal from '../components/AddContactModal';
import { API_BASE } from '../utils/config';
import OnlineUsersPanel from '../components/OnlineUsersPanel';
import { usePresence } from '../contexts/PresenceContext';
import ContactNameWithPresence from '../components/ContactNameWithPresence';

const ContactsPage = () => {
  const { getFilteredContacts, setSearchQuery, searchQuery, deleteContact } = useContacts();
  const { logout, user } = useAuth();
  usePresence(); // ensure context is alive and polling
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();
  const [startChatId, setStartChatId] = useState('');

  const contacts = getFilteredContacts();

  const handleDelete = (id) => {
    if (confirmDeleteId === id) {
      deleteContact(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
    }
  };

  return (
    <div className="main-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-title">ChatApp</div>
          <div className="sidebar-actions">
            <button className="sidebar-btn" onClick={() => navigate('/profile')} title="Profile">👤</button>
            <button className="sidebar-btn" onClick={() => navigate('/settings')} title="Settings">⚙️</button>
            <button className="sidebar-btn" onClick={logout} title="Logout">↩</button>
          </div>
        </div>

        <div className="sidebar-content">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Search contacts..." />

          <button
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: 12 }}
            onClick={() => setIsAddOpen(true)}
          >
            + Add Contact
          </button>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input className="form-input" placeholder="Start chat by User ID" value={startChatId} onChange={(e) => setStartChatId(e.target.value)} />
            <button className="btn btn-secondary" onClick={async () => {
              if (!startChatId.trim()) return;
              try {
                const res = await fetch(`${API_BASE}/users/${encodeURIComponent(startChatId.trim())}`);
                const data = await res.json();
                if (data?.userId) {
                  navigate(`/chat/${data.userId}`);
                }
              } catch {}
            }}>Go</button>
          </div>

          <div style={{ fontSize: 12, color: 'var(--text-light)', marginBottom: 12 }}>
            My ID: <span style={{ fontFamily: 'monospace' }}>{user?.id}</span>
          </div>

          <OnlineUsersPanel onSelectUser={(u) => navigate(`/chat/${u.userId}`)} />

          <ul className="contact-list">
            {contacts.map(contact => (
              <li key={contact.id} className="contact-item" onClick={() => navigate(`/chat/${contact.id}`)}>
                <div className="contact-avatar">{contact.name.charAt(0)}</div>
                <div className="contact-info">
                  <div className="contact-name"><ContactNameWithPresence id={contact.id} name={contact.name} /></div>
                  <div className="contact-last-message">{contact.lastMessage}</div>
                </div>
                <div className="contact-meta">
                  <div className="contact-time">{new Date(contact.lastMessageTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
                  {contact.unreadCount > 0 && (
                    <div className="unread-badge">{contact.unreadCount}</div>
                  )}
                </div>
                <button
                  className="sidebar-btn"
                  style={{ marginLeft: 8 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(contact.id);
                  }}
                  title={confirmDeleteId === contact.id ? 'Click to confirm delete' : 'Delete contact'}
                >
                  {confirmDeleteId === contact.id ? '❗' : '🗑'}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <AddContactModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} />
      </aside>

      <main className="main-content">
        <div style={{ padding: 24, borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ margin: 0 }}>{user?.name}</h2>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{user?.email}</div>
          </div>
          <div>
            <Link to="/search" className="btn btn-secondary">Search</Link>
          </div>
        </div>

        <div style={{ padding: 24 }}>
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 80 }}>
            <p>Select a contact from the left to start chatting</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ContactsPage;
