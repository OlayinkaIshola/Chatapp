import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ContactsProvider } from './contexts/ContactsContext';
import { MessagesProvider } from './contexts/MessagesContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { SocketProvider } from './contexts/SocketContext';
import { PresenceProvider } from './contexts/PresenceContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingScreen from './components/LoadingScreen';
import NotificationContainer from './components/NotificationContainer';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ContactsPage from './pages/ContactsPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import SearchPage from './pages/SearchPage';

import './App.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <SocketProvider>
          <PresenceProvider>
            <ContactsProvider>
              <MessagesProvider>
                <NotificationProvider>
                  <a href="#main" className="skip-to-content">Skip to content</a>
                  <div className="App">
                    <Routes>
                      {/* Public Routes */}
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                      {/* Protected Routes */}
                      <Route path="/contacts" element={
                        <ProtectedRoute>
                          <ContactsPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/chat/:contactId?" element={
                        <ProtectedRoute>
                          <ChatPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/profile" element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      } />
                      <Route path="/settings" element={
                        <ProtectedRoute>
                          <SettingsPage />
                        </ProtectedRoute>
                      } />
                      <Route path="/search" element={
                        <ProtectedRoute>
                          <SearchPage />
                        </ProtectedRoute>
                      } />

                      {/* Default redirect */}
                      <Route path="/" element={<Navigate to="/contacts" replace />} />
                    </Routes>

                    <NotificationContainer />
                    <LoadingScreen />
                  </div>
                </NotificationProvider>
              </MessagesProvider>
            </ContactsProvider>
          </PresenceProvider>
        </SocketProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
