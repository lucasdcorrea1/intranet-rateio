import React from 'react';
import { Route, Routes } from 'react-router-dom';
import AuthLogin from 'pages/authentication/auth-forms/AuthLogin';
import AuthRegister from 'pages/authentication/register';

const LoginRoutes = () => {
  return (
    <Routes>
      <Route index element={<AuthLogin />} />
      {/* <Route path="register" element={<AuthRegister />} /> */}
    </Routes>
  );
};

export default LoginRoutes;
