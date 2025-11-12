import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';

function AuthProbe() {
  const { isAuthenticated, login, user } = useAuth();
  return (
    <div>
      <div data-testid="auth-state">{isAuthenticated ? 'yes' : 'no'}</div>
      <div data-testid="user-email">{user?.email || ''}</div>
      <button onClick={() => login('test@example.com', 'secret')}>login</button>
    </div>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('logs in and persists user', async () => {
    render(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-state').textContent).toBe('no');

    fireEvent.click(screen.getByText('login'));

    await waitFor(() => expect(screen.getByTestId('auth-state').textContent).toBe('yes'), { timeout: 2000 });
    expect(screen.getByTestId('user-email').textContent).toBe('test@example.com');

    const stored = JSON.parse(localStorage.getItem('chatapp_user'));
    expect(stored).toBeTruthy();
    expect(stored.email).toBe('test@example.com');
  });
});

