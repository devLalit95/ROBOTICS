import React from 'react';
import { AlertTriangle, Home, ArrowLeft } from 'lucide-react';
import Button from '../ui/Button';
import { useNavigate } from 'react-router-dom';

const ErrorPage = ({ 
  title = "Something went wrong", 
  message = "We encountered an unexpected error. Please try again later.",
  showBackButton = true,
  showHomeButton = true 
}) => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="card text-center">
          <div className="mb-6">
            <div className="w-16 h-16 bg-error-tint rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-error" />
            </div>
            <h1 className="text-h1 font-semibold text-text-primary mb-2">
              {title}
            </h1>
            <p className="text-body text-text-secondary">
              {message}
            </p>
          </div>

          <div className="flex gap-3 justify-center">
            {showBackButton && (
              <Button
                variant="outline"
                size="medium"
                onClick={() => navigate(-1)}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            )}
            {showHomeButton && (
              <Button
                variant="primary"
                size="medium"
                onClick={() => navigate('/')}
                className="flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Go to Home
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;