import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { ContactsProvider, useContacts } from '../contexts/ContactsContext';
import { AuthProvider } from '../contexts/AuthContext';

function wrapper({ children }) {
  return (
    <AuthProvider>
      <ContactsProvider>{children}</ContactsProvider>
    </AuthProvider>
  );
}

describe('ContactsContext', () => {
  beforeEach(() => {
    localStorage.clear();
    // Seed logged-in user so ContactsContext can persist using user.id
    localStorage.setItem('chatapp_user', JSON.stringify({ id: 'test-user', email: 'test@example.com', name: 'Tester' }));
    // Ensure no default contacts are loaded during test
    localStorage.setItem('chatapp_contacts_test-user', JSON.stringify([]));
  });

  test('filters contacts by search query', async () => {
    const { result } = renderHook(() => useContacts(), { wrapper });

    await act(async () => {
      await result.current.addContact({ id: 'abc', name: 'Alice', email: 'alice@x.com', phone: '' });
      await result.current.addContact({ id: 'def', name: 'Bob', email: 'bob@x.com', phone: '' });
      result.current.setSearchQuery('ali');
    });

    const filtered = result.current.getFilteredContacts();
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('Alice');
  });
});

