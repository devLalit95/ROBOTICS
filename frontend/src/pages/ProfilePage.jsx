import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  Landmark,
  Shield,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw,
  Upload
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Tabs from '../components/ui/Tabs';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import DocumentCard from '../components/documents/DocumentCard';
import FileUpload from '../components/documents/FileUpload';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import studentProfileService from '../services/studentProfileService';
import documentService from '../services/documentService';

/**
 * Student Profile Page conforming to design.md §35.4
 */
const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('academic');
  const [profile, setProfile] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const loadProfileData = async () => {
      setIsLoading(true);
      try {
        const [profileData, docsData] = await Promise.all([
          studentProfileService.getProfile(),
          documentService.getStudentDocuments(),
        ]);
        setProfile(profileData);
        setDocuments(docsData);
      } catch (err) {
        console.error('Error loading profile:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadProfileData();
  }, []);

  const handleChange = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await studentProfileService.updateProfile(profile);
      setProfile(updated);
      updateUserProfile({ name: updated.fullName });
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile changes were saved and eligibility scores re-evaluated.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error Saving Profile',
        message: 'Could not complete profile update. Please retry.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDocumentUploaded = async (fileInfo) => {
    const newDoc = await documentService.uploadStudentDocument({
      name: fileInfo.name,
      category: activeTab === 'academic' ? 'Academic' : 'General',
      size: fileInfo.size,
    });
    setDocuments((prev) => [newDoc, ...prev]);
    addToast({
      type: 'success',
      title: 'Document Uploaded',
      message: `${fileInfo.name} was successfully attached and queued for verification.`,
    });
  };

  if (isLoading || !profile) {
    return (
      <AppShell title="Student Profile">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Loading profile data...</p>
        </div>
      </AppShell>
    );
  }

  const completion = profile.completionPercentage || 85;

  const profileTabs = [
    { id: 'academic', label: 'Academic Information' },
    { id: 'financial', label: 'Financial & Income' },
    { id: 'demographic', label: 'Category & Demographic' },
    { id: 'documents', label: `Documents (${documents.length})` },
  ];

  return (
    <AppShell title="Student Profile">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Profile Summary Card (4 cols) (§35.4) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <div className="flex flex-col items-center text-center pb-4 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              {/* Profile Avatar with completion ring */}
              <div
                style={{
                  position: 'relative',
                  width: '80px',
                  height: '80px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'var(--color-primary-tint)',
                  color: 'var(--color-primary)',
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  marginBottom: 'var(--space-3)',
                  border: '3px solid var(--color-primary)',
                }}
              >
                {profile.fullName ? profile.fullName.charAt(0) : 'A'}
              </div>

              <h2 className="text-h3 font-semibold text-primary">{profile.fullName}</h2>
              <p className="text-body-sm text-secondary mt-0.5">{profile.course}</p>
              <p className="text-caption text-muted">{profile.institution}</p>

              <div className="flex gap-2 mt-3">
                <StatusBadge status="active" label="Student Verified" />
                {/* <StatusBadge status="info" label={profile.category || 'OBC'} /> */}
              </div>
            </div>

            {/* Profile Completion Meter (§25) */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-body-sm mb-1.5">
                <span className="font-medium text-secondary">Profile Completeness</span>
                <span className="font-bold text-brand">{completion}%</span>
              </div>
              <div
                style={{
                  height: '8px',
                  backgroundColor: 'var(--color-surface-sunken)',
                  borderRadius: 'var(--radius-pill)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${completion}%`,
                    backgroundColor: completion >= 80 ? 'var(--color-success)' : 'var(--color-primary)',
                    borderRadius: 'var(--radius-pill)',
                    transition: 'width var(--transition-normal)',
                  }}
                />
              </div>
              <p className="text-caption text-muted mt-2">
                High profile completion directly enables instant automated verification by the eligibility engine.
              </p>
            </div>

            {/* Quick Meta List */}
            <div className="space-y-2 text-caption pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="flex justify-between">
                <span className="text-muted">Aadhaar Linked:</span>
                <span className="font-medium text-primary">{profile.aadhaarNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">State / Domicile:</span>
                <span className="font-medium text-primary">{profile.state}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Annual Income:</span>
                <span className="font-medium text-primary">₹{Number(profile.annualIncome).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Current CGPA:</span>
                <span className="font-medium text-primary">{profile.currentCgpa} / 10.0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Sections Forms (8 cols) (§35.4) */}
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card">
            <Tabs
              tabs={profileTabs}
              activeTab={activeTab}
              onChange={setActiveTab}
            />

            <form onSubmit={handleSave}>
              {/* Tab 1: Academic Information */}
              {activeTab === 'academic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Education Level"
                      value={profile.educationLevel || ''}
                      onChange={(e) => handleChange('educationLevel', e.target.value)}
                      required
                    />
                    <Input
                      label="Degree / Course"
                      value={profile.course || ''}
                      onChange={(e) => handleChange('course', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="University / College"
                      value={profile.institution || ''}
                      onChange={(e) => handleChange('institution', e.target.value)}
                      required
                    />
                    <Input
                      label="Roll Number / Enrollment No"
                      value={profile.rollNumber || ''}
                      onChange={(e) => handleChange('rollNumber', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="Class 10th Percentage"
                      type="number"
                      value={profile.tenthPercentage || ''}
                      onChange={(e) => handleChange('tenthPercentage', Number(e.target.value))}
                      helperText="Minimum 50% for standard schemes"
                      required
                    />
                    <Input
                      label="Class 12th Percentage"
                      type="number"
                      value={profile.twelfthPercentage || ''}
                      onChange={(e) => handleChange('twelfthPercentage', Number(e.target.value))}
                      required
                    />
                    <Input
                      label="Graduation Score (%)"
                      type="number"
                      value={profile.graduationPercentage || ''}
                      onChange={(e) => handleChange('graduationPercentage', Number(e.target.value))}
                      helperText="Used for Post-Matric & PG"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Current CGPA"
                      type="number"
                      step="0.1"
                      value={profile.currentCgpa || ''}
                      onChange={(e) => handleChange('currentCgpa', Number(e.target.value))}
                    />
                    <Input
                      label="Current Year / Semester"
                      value={profile.currentYear || ''}
                      onChange={(e) => handleChange('currentYear', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Tab 2: Financial Information */}
              {activeTab === 'financial' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Annual Family Income (₹)"
                      type="number"
                      value={profile.annualIncome || ''}
                      onChange={(e) => handleChange('annualIncome', Number(e.target.value))}
                      helperText="Gross annual household income from all sources"
                      required
                    />
                    <Input
                      label="Income Certificate Number"
                      value={profile.incomeCertificateNumber || ''}
                      onChange={(e) => handleChange('incomeCertificateNumber', e.target.value)}
                      helperText="Issued by Tehsildar / District Magistrate"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Certificate Issue Date"
                      type="date"
                      value={profile.incomeCertificateIssueDate || ''}
                      onChange={(e) => handleChange('incomeCertificateIssueDate', e.target.value)}
                      required
                    />
                    <Input
                      label="Father's / Guardian's Occupation"
                      value={profile.fatherOccupation || ''}
                      onChange={(e) => handleChange('fatherOccupation', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <Input
                      label="Bank Name (Aadhaar Seeded)"
                      value={profile.bankName || ''}
                      onChange={(e) => handleChange('bankName', e.target.value)}
                      required
                    />
                    <Input
                      label="Account Number"
                      value={profile.accountNumber || ''}
                      onChange={(e) => handleChange('accountNumber', e.target.value)}
                      required
                    />
                    <Input
                      label="IFSC Code"
                      value={profile.ifscCode || ''}
                      onChange={(e) => handleChange('ifscCode', e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              {/* Tab 3: Category & Demographic Information */}
              {activeTab === 'demographic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Gender"
                      value={profile.gender || 'Male'}
                      onChange={(e) => handleChange('gender', e.target.value)}
                      options={['Male', 'Female', 'Other']}
                      required
                    />
                    <Input
                      label="Date of Birth"
                      type="date"
                      value={profile.dob || ''}
                      onChange={(e) => handleChange('dob', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Reservation Category"
                      value={profile.category || 'OBC'}
                      onChange={(e) => handleChange('category', e.target.value)}
                      options={['General', 'OBC', 'SC', 'ST', 'EWS', 'Minorities']}
                      required
                    />
                    <Input
                      label="Sub-Caste / Community"
                      value={profile.subCaste || ''}
                      onChange={(e) => handleChange('subCaste', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Resident State / Domicile"
                      value={profile.state || ''}
                      onChange={(e) => handleChange('state', e.target.value)}
                      required
                    />
                    <Input
                      label="Aadhaar Card Number"
                      value={profile.aadhaarNumber || ''}
                      onChange={(e) => handleChange('aadhaarNumber', e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-surface-sunken rounded-sm">
                    <input
                      type="checkbox"
                      id="hasDisability"
                      checked={profile.hasDisability || false}
                      onChange={(e) => handleChange('hasDisability', e.target.checked)}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <label htmlFor="hasDisability" className="text-body-sm font-medium text-primary cursor-pointer">
                      Applicant is specially abled (Person with Disability ≥ 40%)
                    </label>
                  </div>
                </div>
              )}

              {/* Tab 4: Documents List */}
              {activeTab === 'documents' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-body font-semibold text-primary mb-1">
                      Uploaded Verification Documents
                    </h4>
                    <p className="text-body-sm text-secondary mb-4">
                      These documents are automatically verified and passed to the UiPath automation worker for portal form filling.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                      {documents.map((doc) => (
                        <DocumentCard
                          key={doc.id}
                          document={doc}
                          onView={(d) => addToast({ type: 'info', title: 'Document Preview', message: `Viewing ${d.name}` })}
                          onDownload={(d) => addToast({ type: 'success', title: 'Download Ready', message: `Downloading ${d.name}` })}
                          onDelete={(id) => {
                            setDocuments(documents.filter((d) => d.id !== id));
                            addToast({ type: 'info', title: 'Document Removed', message: 'Document removed from profile.' });
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <FileUpload
                    label="Attach Additional Certificate"
                    onFileSelect={handleDocumentUploaded}
                    helperText="Upload official PDF / image certificates (Income, Caste, Marksheets) up to 5MB"
                  />
                </div>
              )}

              {/* Sticky / Dedicated Footer Save Button (§35.4) */}
              <div
                className="flex items-center justify-end gap-3 pt-6 mt-6"
                style={{ borderTop: '1px solid var(--color-border)' }}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="medium"
                  onClick={() => studentProfileService.getProfile().then(setProfile)}
                  icon={RotateCcw}
                >
                  Discard Changes
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  size="medium"
                  loading={isSaving}
                  icon={Save}
                >
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default ProfilePage;