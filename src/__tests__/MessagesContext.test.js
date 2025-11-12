import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { MessagesProvider, useMessages } from '../contexts/MessagesContext';
import { AuthProvider } from '../contexts/AuthContext';
import { SocketContext } from '../contexts/SocketContext';

function createFakeSocket() {
  const handlers = {};
  return {
    on: (evt, cb) => { handlers[evt] = cb; },
    off: (evt) => { delete handlers[evt]; },
    emit: (evt, payload) => {
      if (evt === 'message:send') {
        const { recipientId, content, type, clientTempId } = payload;
        const serverMessage = {
          id: 'server-id-1',
          contactId: recipientId,
          senderId: 'test-user',
          content,
          type,
          timestamp: new Date().toISOString(),
          isRead: false,
          status: 'delivered',
          clientTempId
        };
        handlers['message:new'] && handlers['message:new'](serverMessage);
      }
    }
  };
}

function wrapper({ children }) {
  const fake = createFakeSocket();
  return (
    <AuthProvider>
      <SocketContext.Provider value={{ socket: fake }}>
        <MessagesProvider>{children}</MessagesProvider>
      </SocketContext.Provider>
    </AuthProvider>
  );
}

describe('MessagesContext', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('chatapp_user', JSON.stringify({ id: 'test-user', email: 'test@example.com', name: 'Tester' }));
  });

  test('adds and retrieves messages by contact', async () => {
    const { result } = renderHook(() => useMessages(), { wrapper });

    await act(async () => {
      await result.current.sendMessage('contact-1', 'Hello');
    });

    const msgs = result.current.getMessagesForContact('contact-1');
    expect(msgs.length).toBeGreaterThan(0);
    expect(msgs[msgs.length - 1].content).toBe('Hello');
  });
});

