import React from 'react';
import { useNotification } from '../contexts/NotificationContext';
import './LoadingScreen.css';

const LoadingScreen = ({ message = 'Loading...' }) => {
  const { isLoading } = useNotification();

  if (!isLoading) return null;

  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="loading-spinner-large"></div>
        <p className="loading-message">{message}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
