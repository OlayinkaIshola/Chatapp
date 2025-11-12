import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_BASE } from '../utils/config';

const PresenceContext = createContext();

export const PresenceProvider = ({ children }) => {
  const [onlineUsers, setOnlineUsers] = useState([]);

  const fetchOnline = async () => {
    try {
      const res = await fetch(`${API_BASE}/users/online`);
      const data = await res.json();
      setOnlineUsers(Array.isArray(data) ? data : []);
    } catch {
      setOnlineUsers([]);
    }
  };

  useEffect(() => {
    fetchOnline();
    const id = setInterval(fetchOnline, 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <PresenceContext.Provider value={{ onlineUsers }}>
      {children}
    </PresenceContext.Provider>
  );
};

export const usePresence = () => useContext(PresenceContext);
