import React from 'react';
import { Navigate } from 'react-router-dom';

const PatientRoute = ({ children }) => {
  const auth = localStorage.getItem("user");
  const user = auth ? JSON.parse(auth) : null;

  // Redirect to home if not logged in OR if not a doctor
  if (!user || user.role !== 'user') {
    return <Navigate to="/" />;
  }

  return children;
};

export default PatientRoute;