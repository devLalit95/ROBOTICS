import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Mail, Lock, ArrowLeft, AlertCircle, CheckCircle } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import authService from '../../services/authService';

const PasswordReset = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  
  const [isResetMode, setIsResetMode] = useState(!!token);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiMessage, setApiMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const validateForgotPassword = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateResetPassword = () => {
    const newErrors = {};
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    // Clear API message when user starts typing
    if (apiMessage) {
      setApiMessage('');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    
    if (!validateForgotPassword()) {
      return;
    }
    
    setIsLoading(true);
    setApiMessage('');
    
    try {
      const response = await authService.forgotPassword(formData.email);
      console.log('Password reset initiated:', response);
      
      setApiMessage('Password reset instructions have been sent to your email.');
      setIsSuccess(true);
      
    } catch (error) {
      console.error('Password reset error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to initiate password reset. Please try again.';
      setApiMessage(errorMessage);
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (!validateResetPassword()) {
      return;
    }
    
    setIsLoading(true);
    setApiMessage('');
    
    try {
      const response = await authService.resetPassword({
        token: token,
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });
      
      console.log('Password reset successful:', response);
      
      setApiMessage('Password reset successful! Redirecting to login...');
      setIsSuccess(true);
      
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (error) {
      console.error('Password reset error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to reset password. Please try again.';
      setApiMessage(errorMessage);
      setIsSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="mb-6">
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-body-sm">Back to login</span>
        </button>
        
        <h2 className="text-h2 font-semibold text-text-primary mb-2">
          {isResetMode ? 'Reset Password' : 'Forgot Password'}
        </h2>
        <p className="text-body text-text-secondary">
          {isResetMode 
            ? 'Enter your new password below'
            : 'Enter your email address and we\'ll send you instructions to reset your password'
          }
        </p>
      </div>

      {apiMessage && (
        <div className={`mb-4 p-3 border-l-3 rounded-sm flex items-start gap-2 ${
          isSuccess 
            ? 'bg-success-tint border-success' 
            : 'bg-error-tint border-error'
        }`}>
          {isSuccess ? (
            <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-success" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-error" />
          )}
          <p className={`text-body-sm ${
            isSuccess ? 'text-success' : 'text-error'
          }`}>{apiMessage}</p>
        </div>
      )}

      {!isResetMode ? (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <Input
            id="email"
            name="email"
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
            autoComplete="email"
          />

          <Button
            type="submit"
            variant="primary"
            size="medium"
            loading={isLoading}
            className="w-full"
          >
            Send Reset Instructions
          </Button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4">
          <Input
            id="password"
            name="password"
            type="password"
            label="New Password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
            helperText="Must be at least 6 characters"
            autoComplete="new-password"
          />

          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="Confirm New Password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
            required
            autoComplete="new-password"
          />

          <Button
            type="submit"
            variant="primary"
            size="medium"
            loading={isLoading}
            className="w-full"
          >
            Reset Password
          </Button>
        </form>
      )}

      <div className="mt-6 text-center">
        <p className="text-body text-text-secondary">
          Remember your password?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-text-link hover:underline font-medium"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default PasswordReset;