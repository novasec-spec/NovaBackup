import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  const userSession = sessionStorage.getItem('userSession');
  const session = userSession ? JSON.parse(userSession) : null;
  
  // Check if session exists and is not expired (30 minutes)
  if (!session || (Date.now() - session.loginTime) > 30 * 60 * 1000) {
    sessionStorage.removeItem('userSession');
    return <Navigate to="/login" />;
  }
  
  return children;
};

export default ProtectedRoute;
