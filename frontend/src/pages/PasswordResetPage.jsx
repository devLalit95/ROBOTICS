import React from 'react';
import AuthLayout from '../layouts/AuthLayout';
import PasswordReset from '../components/auth/PasswordReset';

const PasswordResetPage = () => {
  return (
    <AuthLayout>
      <PasswordReset />
    </AuthLayout>
  );
};

export default PasswordResetPage;