import React from 'react';
import { usePresence } from '../contexts/PresenceContext';

const ContactNameWithPresence = ({ id, name }) => {
  const { onlineUsers } = usePresence();
  const isOnline = onlineUsers?.some(u => u.userId === id);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <span>{name}</span>
      <span className={`status-dot ${isOnline ? 'status-online' : 'status-offline'}`} title={isOnline ? 'Online' : 'Offline'} />
    </div>
  );
};

export default ContactNameWithPresence;
