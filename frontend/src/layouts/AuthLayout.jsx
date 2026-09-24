import React from 'react';

const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-display font-bold text-text-primary mb-2">
            ScholarAssist
          </h1>
          <p className="text-body text-text-secondary">
            Smart Scholarship Eligibility Assistant
          </p>
        </div>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
