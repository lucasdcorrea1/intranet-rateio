import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from 'contexts/auth-reducer/auth';
import DashboardLayout from 'layout/Dashboard';

const PrivateRoute = () => {
  const { state } = useAuth();

  console.log({state});
  
  return state.isLoggedIn ? (
    <>
      <DashboardLayout>
        <Outlet />
      </DashboardLayout>
    </>
  ) : (
    <Navigate to="/login" replace />
  );
};

export default PrivateRoute;
