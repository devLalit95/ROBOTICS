import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import UserProfileCard from '../components/user/UserProfileCard';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import authService from '../services/authService';
import userService from '../services/userService';

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: ''
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      navigate('/login');
      return;
    }

    fetchUserProfile();
  }, [navigate]);

  const fetchUserProfile = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await authService.getCurrentUser();
      setUser(response);
      setFormData({
        name: response.name || '',
        email: response.email || '',
        mobile: response.mobile || ''
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.mobile) {
      newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile = 'Please enter a valid 10-digit mobile number';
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
    // Clear messages when user starts typing
    if (error || successMessage) {
      setError('');
      setSuccessMessage('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSaving(true);
    setError('');
    setSuccessMessage('');
    
    try {
      const updatedUser = await userService.updateCurrentUser(formData);
      setUser(updatedUser);
      setSuccessMessage('Profile updated successfully!');
      setIsEditing(false);
      
      // Update localStorage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
    } catch (error) {
      console.error('Error updating profile:', error);
      setError('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      mobile: user?.mobile || ''
    });
    setErrors({});
    setError('');
    setSuccessMessage('');
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-8">
        <UserProfileCard isLoading={true} />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-text-secondary hover:text-text-primary mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="text-body-sm">Back to Dashboard</span>
        </button>
        
        <h1 className="text-h1 font-semibold text-text-primary mb-2">My Profile</h1>
        <p className="text-body text-text-secondary">
          Manage your account information and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <UserProfileCard user={user} onEdit={() => setIsEditing(true)} />
        </div>

        <div>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-h2 font-semibold text-text-primary">
                {isEditing ? 'Edit Profile' : 'Profile Information'}
              </h2>
              {!isEditing && (
                <Button
                  variant="outline"
                  size="small"
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </Button>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 bg-error-tint border-l-3 border-error rounded-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-error" />
                <p className="text-body-sm text-error">{error}</p>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 bg-success-tint border-l-3 border-success rounded-sm flex items-start gap-2">
                <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-success" />
                <p className="text-body-sm text-success">{successMessage}</p>
              </div>
            )}

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-4">
                <Input
                  id="name"
                  name="name"
                  type="text"
                  label="Full Name"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                  error={errors.name}
                  required
                />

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
                />

                <Input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  label="Mobile Number"
                  placeholder="9876543210"
                  value={formData.mobile}
                  onChange={handleChange}
                  error={errors.mobile}
                  required
                />

                <div className="flex gap-3 pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    loading={isSaving}
                  >
                    Save Changes
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <p className="text-body-sm text-text-muted mb-1">Full Name</p>
                  <p className="text-body text-text-primary">{user?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-body-sm text-text-muted mb-1">Email Address</p>
                  <p className="text-body text-text-primary">{user?.email || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-body-sm text-text-muted mb-1">Mobile Number</p>
                  <p className="text-body text-text-primary">{user?.mobile || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-body-sm text-text-muted mb-1">Role</p>
                  <p className="text-body text-text-primary">{user?.role || 'STUDENT'}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;