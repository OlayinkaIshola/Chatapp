import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setSocket(prev => {
        if (prev) prev.disconnect();
        return null;
      });
      return;
    }

    const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:4000';
    const s = io(SOCKET_URL, { transports: ['websocket'] });

    s.on('connect', () => {
      s.emit('auth:init', { userId: user.id, name: user.name });
    });

    setSocket(s);

    return () => {
      s.disconnect();
    };
  }, [isAuthenticated, user]);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx.socket;
};
