import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from 'contexts/auth-reducer/auth';

const IndexRedirect = () => {
  const { state } = useAuth();

  return state.isLoggedIn ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
};

export default IndexRedirect;
