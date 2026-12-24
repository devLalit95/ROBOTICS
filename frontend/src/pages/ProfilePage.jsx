import { useState, useEffect } from 'react';
import {
  Save,
  RotateCcw,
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
import { useProfile } from '../context/ProfileContext';
import { useToast } from '../context/ToastContext';
import documentService from '../services/documentService';
import { GENDER_OPTIONS, CATEGORY_OPTIONS, EDUCATION_LEVEL_OPTIONS } from '../services/profileService';
import { formatDate } from '../components/scholarships/labels';

const money = (value) =>
  value === null || value === undefined || Number.isNaN(Number(value))
    ? '—'
    : `₹${Number(value).toLocaleString('en-IN')}`;

const num = (value) => (value === null || value === undefined ? '' : value);

/**
 * Student Profile Page — backed by /api/students/me via ProfileContext.
 */
const ProfilePage = () => {
  const { user, updateUserProfile } = useAuth();
  const { view, completionPercentage, loading: profileLoading, error: profileError, save, refresh } = useProfile();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('academic');
  const [form, setForm] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  // Load documents (separate module) once.
  useEffect(() => {
    documentService.getStudentDocuments()
      .then(setDocuments)
      .catch(() => setDocuments([]));
  }, []);

  // Sync the editable form whenever the shared profile object changes.
  const [syncedView, setSyncedView] = useState(undefined);
  if (!profileLoading && syncedView !== view) {
    setSyncedView(view);
    setForm(view
      ? { ...view, dob: view.dob ?? '', gender: view.genderCode || '', hasDisability: view.hasDisability }
      : {});
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...(prev || {}), [field]: value }));
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    setIsSaving(true);
    try {
      const saved = await save(form || {});
      updateUserProfile({ name: saved?.userName || user?.name });
      addToast({
        type: 'success',
        title: 'Profile Updated',
        message: 'Your profile changes were saved. Recommendations and eligibility will use the updated data.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Error Saving Profile',
        message: err.message || 'Could not complete profile update. Please retry.',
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
      message: `${fileInfo.name} was successfully attached.`,
    });
  };

  if (profileLoading && !form) {
    return (
      <AppShell title="Student Profile">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Loading profile data...</p>
        </div>
      </AppShell>
    );
  }

  const completion = completionPercentage ?? 0;
  const displayName = view?.fullName || user?.name || 'Student';

  const profileTabs = [
    { id: 'academic', label: 'Academic Information' },
    { id: 'financial', label: 'Financial & Income' },
    { id: 'demographic', label: 'Personal & Demographic' },
    { id: 'documents', label: `Documents (${documents.length})` },
  ];

  return (
    <AppShell title="Student Profile">
      {profileError && <p role="alert" className="text-error">{profileError}</p>}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Profile Summary Card */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <div className="flex flex-col items-center text-center pb-4 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <div
                style={{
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
                {displayName ? displayName.charAt(0).toUpperCase() : 'S'}
              </div>

              <h2 className="text-h3 font-semibold text-primary">{displayName}</h2>
              <p className="text-body-sm text-secondary mt-0.5">{view?.course || 'No course on file'}</p>
              <p className="text-caption text-muted">{view?.institution || '—'}</p>

              <div className="flex gap-2 mt-3">
                <StatusBadge status="active" label={view ? 'Profile Saved' : 'No Profile Yet'} />
                {view?.category && <StatusBadge status="info" label={view.category} />}
              </div>
              {view?.updatedAt && (
                <p className="text-caption text-muted mt-2">Last updated {formatDate(view.updatedAt)}</p>
              )}
            </div>

            {/* Profile Completion Meter — real backend percentage */}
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
                Complete fields feed directly into the eligibility engine.
              </p>
            </div>

            {/* Quick Meta List — only real fields */}
            <div className="space-y-2 text-caption pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="flex justify-between">
                <span className="text-muted">State / Domicile:</span>
                <span className="font-medium text-primary">{view?.domicile || view?.state || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Annual Income:</span>
                <span className="font-medium text-primary">{money(view?.annualIncome)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Current CGPA:</span>
                <span className="font-medium text-primary">{view?.currentCgpa ?? '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Category:</span>
                <span className="font-medium text-primary">{view?.category || '—'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Tabbed Forms */}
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
                    <Select
                      label="Education Level"
                      value={form?.educationLevel || ''}
                      onChange={(e) => handleChange('educationLevel', e.target.value)}
                      options={[{ value: '', label: 'Select level' }, ...EDUCATION_LEVEL_OPTIONS]}
                    />
                    <Input
                      label="Degree / Course"
                      value={form?.course || ''}
                      onChange={(e) => handleChange('course', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="University / College"
                      value={form?.institution || ''}
                      onChange={(e) => handleChange('institution', e.target.value)}
                    />
                    <Input
                      label="Academic Year"
                      value={form?.academicYear || ''}
                      onChange={(e) => handleChange('academicYear', e.target.value)}
                      helperText="e.g. 2025-26"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="Class 10th Percentage"
                      type="number"
                      step="0.1"
                      value={num(form?.tenthPercentage)}
                      onChange={(e) => handleChange('tenthPercentage', e.target.value === '' ? null : Number(e.target.value))}
                    />
                    <Input
                      label="Class 12th Percentage"
                      type="number"
                      step="0.1"
                      value={num(form?.twelfthPercentage)}
                      onChange={(e) => handleChange('twelfthPercentage', e.target.value === '' ? null : Number(e.target.value))}
                    />
                    <Input
                      label="Graduation Score (%)"
                      type="number"
                      step="0.1"
                      value={num(form?.graduationPercentage)}
                      onChange={(e) => handleChange('graduationPercentage', e.target.value === '' ? null : Number(e.target.value))}
                      helperText="Used for Post-Matric & PG"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Current CGPA"
                      type="number"
                      step="0.01"
                      value={num(form?.currentCgpa)}
                      onChange={(e) => handleChange('currentCgpa', e.target.value === '' ? null : Number(e.target.value))}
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
                      value={num(form?.annualIncome)}
                      onChange={(e) => handleChange('annualIncome', e.target.value === '' ? null : Number(e.target.value))}
                      helperText="Gross annual household income from all sources"
                    />
                    <Input
                      label="Income Source"
                      value={form?.incomeSource || ''}
                      onChange={(e) => handleChange('incomeSource', e.target.value)}
                      helperText="e.g. Agriculture, Salary, Business"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Account Holder Name"
                      value={form?.accountHolderName || ''}
                      onChange={(e) => handleChange('accountHolderName', e.target.value)}
                    />
                    <Input
                      label="Bank Name"
                      value={form?.bankName || ''}
                      onChange={(e) => handleChange('bankName', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Account Number"
                      value={form?.accountNumber || ''}
                      onChange={(e) => handleChange('accountNumber', e.target.value)}
                    />
                    <Input
                      label="IFSC Code"
                      value={form?.ifscCode || ''}
                      onChange={(e) => handleChange('ifscCode', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Tab 3: Personal & Demographic */}
              {activeTab === 'demographic' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Date of Birth"
                      type="date"
                      value={form?.dob || ''}
                      onChange={(e) => handleChange('dob', e.target.value)}
                    />
                    <Select
                      label="Gender"
                      value={form?.gender || ''}
                      onChange={(e) => handleChange('gender', e.target.value)}
                      options={[{ value: '', label: 'Select gender' }, ...GENDER_OPTIONS]}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Select
                      label="Reservation Category"
                      value={form?.category || ''}
                      onChange={(e) => handleChange('category', e.target.value)}
                      options={[{ value: '', label: 'Select category' }, ...CATEGORY_OPTIONS]}
                    />
                    <Input
                      label="Resident State"
                      value={form?.state || ''}
                      onChange={(e) => handleChange('state', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Domicile State"
                      value={form?.domicile || ''}
                      onChange={(e) => handleChange('domicile', e.target.value)}
                      helperText="Leave blank to use resident state"
                    />
                    <Input
                      label="Parent / Guardian Mobile"
                      value={form?.parentMobile || ''}
                      onChange={(e) => handleChange('parentMobile', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Father's Name"
                      value={form?.fatherName || ''}
                      onChange={(e) => handleChange('fatherName', e.target.value)}
                    />
                    <Input
                      label="Mother's Name"
                      value={form?.motherName || ''}
                      onChange={(e) => handleChange('motherName', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="Address"
                      value={form?.address || ''}
                      onChange={(e) => handleChange('address', e.target.value)}
                    />
                    <Input
                      label="City"
                      value={form?.city || ''}
                      onChange={(e) => handleChange('city', e.target.value)}
                    />
                    <Input
                      label="Pincode"
                      value={form?.pincode || ''}
                      onChange={(e) => handleChange('pincode', e.target.value)}
                    />
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-surface-sunken rounded-sm">
                    <input
                      type="checkbox"
                      id="hasDisability"
                      checked={Boolean(form?.hasDisability)}
                      onChange={(e) => handleChange('hasDisability', e.target.checked)}
                      style={{ accentColor: 'var(--color-primary)' }}
                    />
                    <label htmlFor="hasDisability" className="text-body-sm font-medium text-primary cursor-pointer">
                      Applicant is specially abled (Person with Disability ≥ 40%)
                    </label>
                  </div>
                </div>
              )}

              {/* Tab 4: Documents */}
              {activeTab === 'documents' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-body font-semibold text-primary mb-1">
                      Uploaded Verification Documents
                    </h4>
                    <p className="text-body-sm text-secondary mb-4">
                      Documents you upload here support eligibility verification for scholarship applications.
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
                      {documents.length === 0 && (
                        <p className="text-body-sm text-muted">No documents uploaded yet.</p>
                      )}
                    </div>
                  </div>

                  <FileUpload
                    label="Attach Additional Certificate"
                    onFileSelect={handleDocumentUploaded}
                    helperText="Upload official PDF / image certificates (Income, Caste, Marksheets) up to 5MB"
                  />
                </div>
              )}

              {/* Footer Save Button */}
              <div
                className="flex items-center justify-end gap-3 pt-6 mt-6"
                style={{ borderTop: '1px solid var(--color-border)' }}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="medium"
                  onClick={() => refresh()}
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
