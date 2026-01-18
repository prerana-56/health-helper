import React from 'react';
import { Navigate } from 'react-router-dom';

const DoctorRoute = ({ children }) => {
  const auth = localStorage.getItem("user");
  const user = auth ? JSON.parse(auth) : null;

  // Redirect to home if not logged in OR if not a doctor
  if (!user || user.role !== 'doctor') {
    return <Navigate to="/" />;
  }

  return children;
};

export default DoctorRoute;