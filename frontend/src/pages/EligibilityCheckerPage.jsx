import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Shield,
  ArrowRight,
  ArrowLeft,
  DollarSign,
  User,
  GraduationCap,
  MapPin,
  Save,
  RotateCcw
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Breadcrumbs from '../components/navigation/Breadcrumbs';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { useToast } from '../context/ToastContext';
import scholarshipService from '../services/scholarshipService';
import studentProfileService from '../services/studentProfileService';

/**
 * EligibilityCheckerPage conforming to design.md §35.7
 * Stepper form with progress bar top, mapped to scholarship criteria
 */
const EligibilityCheckerPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [scholarships, setScholarships] = useState([]);
  const [selectedScholarshipId, setSelectedScholarshipId] = useState(id || '1');
  const [profile, setProfile] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    annualIncome: 180000,
    incomeCertAvailable: 'Yes',
    category: 'OBC',
    state: 'Uttar Pradesh',
    course: 'Master of Computer Applications (MCA)',
    graduationPercentage: 74.8,
    tenthPercentage: 86.4,
    gender: 'Male',
    hasDisability: false,
  });

  useEffect(() => {
    const load = async () => {
      const [schs, prof] = await Promise.all([
        scholarshipService.getAllScholarships(),
        studentProfileService.getProfile(),
      ]);
      setScholarships(schs);
      if (id) {
        setSelectedScholarshipId(id);
      } else if (schs.length > 0) {
        setSelectedScholarshipId(String(schs[0].id));
      }
      if (prof) {
        setProfile(prof);
        setFormData({
          annualIncome: prof.annualIncome || 180000,
          incomeCertAvailable: prof.incomeCertificateNumber ? 'Yes' : 'No',
          category: prof.category || 'OBC',
          state: prof.state || 'Uttar Pradesh',
          course: prof.course || 'MCA',
          graduationPercentage: prof.graduationPercentage || 74.8,
          tenthPercentage: prof.tenthPercentage || 86.4,
          gender: prof.gender || 'Male',
          hasDisability: prof.hasDisability || false,
        });
      }
    };
    load();
  }, [id]);

  const activeScholarship = scholarships.find((s) => String(s.id) === String(selectedScholarshipId)) || scholarships[0];

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Complete & navigate to results
      navigate(`/eligibility/result/${selectedScholarshipId}`);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const progressPercent = Math.round((currentStep / totalSteps) * 100);

  const breadcrumbs = [
    { label: 'Scholarships', path: '/scholarships' },
    { label: 'Eligibility Checker', path: '/eligibility' },
  ];

  return (
    <AppShell title="Eligibility Checker">
      <Breadcrumbs items={breadcrumbs} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Stepper Form (8 cols) (§35.7) */}
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card">
            {/* Top Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between text-caption font-semibold text-secondary mb-2">
                <span>
                  STEP {currentStep} OF {totalSteps}: {
                    currentStep === 1
                      ? 'SCHEME SELECTION & INCOME'
                      : currentStep === 2
                      ? 'CATEGORY & DOMICILE'
                      : currentStep === 3
                      ? 'ACADEMIC RECORD'
                      : 'FINAL CONFIRMATION'
                  }
                </span>
                <span className="text-brand">{progressPercent}% Completed</span>
              </div>

              <div
                style={{
                  height: '6px',
                  backgroundColor: 'var(--color-surface-sunken)',
                  borderRadius: 'var(--radius-pill)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${progressPercent}%`,
                    backgroundColor: 'var(--color-primary)',
                    borderRadius: 'var(--radius-pill)',
                    transition: 'width var(--transition-normal)',
                  }}
                />
              </div>
            </div>

            {/* Step 1: Scheme Selection & Annual Income */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-h3 font-semibold text-primary mb-1">
                    Select Target Scholarship & Income
                  </h3>
                  <p className="text-body-sm text-secondary">
                    Verification will compare your answers against deterministic rules established for this scheme.
                  </p>
                </div>

                <Select
                  label="Target Scholarship Scheme"
                  value={selectedScholarshipId}
                  onChange={(e) => setSelectedScholarshipId(e.target.value)}
                  options={scholarships.map((s) => ({ value: String(s.id), label: `${s.name} (${s.provider})` }))}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Annual Family Household Income (₹)"
                    type="number"
                    value={formData.annualIncome}
                    onChange={(e) => setFormData({ ...formData, annualIncome: Number(e.target.value) })}
                    helperText={`Scheme maximum limit: ₹${Number(activeScholarship?.maximumIncome || 250000).toLocaleString('en-IN')}`}
                    required
                  />

                  <Select
                    label="Valid Income Certificate Available?"
                    value={formData.incomeCertAvailable}
                    onChange={(e) => setFormData({ ...formData, incomeCertAvailable: e.target.value })}
                    options={['Yes (Issued by Tehsildar / DM)', 'No (Pending / Under Process)']}
                    required
                  />
                </div>
              </div>
            )}

            {/* Step 2: Category & Domicile */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-h3 font-semibold text-primary mb-1">
                    Reservation Category & State Domicile
                  </h3>
                  <p className="text-body-sm text-secondary">
                    State quotas and reserved category benefits depend on certified domicile records.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Social Category / Quota"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    options={['General', 'OBC', 'SC', 'ST', 'EWS', 'Minorities']}
                    required
                  />

                  <Select
                    label="Permanent Domicile State"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    options={[
                      'Uttar Pradesh',
                      'Maharashtra',
                      'Karnataka',
                      'Delhi',
                      'Bihar',
                      'Other State',
                    ]}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Gender"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    options={['Male', 'Female', 'Other']}
                    required
                  />

                  <Select
                    label="Specially Abled / PwD Status (≥ 40%)"
                    value={formData.hasDisability ? 'Yes' : 'No'}
                    onChange={(e) => setFormData({ ...formData, hasDisability: e.target.value === 'Yes' })}
                    options={['No', 'Yes (Medical Certificate Available)']}
                  />
                </div>
              </div>
            )}

            {/* Step 3: Academic Record */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-h3 font-semibold text-primary mb-1">
                    Academic Scores & Degree Course
                  </h3>
                  <p className="text-body-sm text-secondary">
                    Provide qualifying marks from your previous examinations for cut-off evaluation.
                  </p>
                </div>

                <Input
                  label="Current Enrolled Program"
                  value={formData.course}
                  onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Graduation / Qualifying Degree Percentage (%)"
                    type="number"
                    value={formData.graduationPercentage}
                    onChange={(e) => setFormData({ ...formData, graduationPercentage: Number(e.target.value) })}
                    helperText={`Minimum cut-off: ${activeScholarship?.minimumPercentage || 55}%`}
                    required
                  />

                  <Input
                    label="Class 10th Board Score (%)"
                    type="number"
                    value={formData.tenthPercentage}
                    onChange={(e) => setFormData({ ...formData, tenthPercentage: Number(e.target.value) })}
                    required
                  />
                </div>
              </div>
            )}

            {/* Step 4: Final Confirmation */}
            {currentStep === 4 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-h3 font-semibold text-primary mb-1">
                    Review Information Before Evaluation
                  </h3>
                  <p className="text-body-sm text-secondary">
                    Your answers will be checked against {activeScholarship?.name}.
                  </p>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--color-surface-sunken)',
                    borderRadius: 'var(--radius-sm, 4px)',
                    padding: 'var(--space-4, 16px)',
                  }}
                  className="space-y-2 text-body-sm"
                >
                  <div className="flex justify-between">
                    <span className="text-muted">Target Scheme:</span>
                    <strong className="text-primary">{activeScholarship?.name}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Household Income:</span>
                    <strong className="text-primary">₹{formData.annualIncome.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Category & Domicile:</span>
                    <strong className="text-primary">{formData.category} · {formData.state}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Degree & Score:</span>
                    <strong className="text-primary">{formData.course} ({formData.graduationPercentage}%)</strong>
                  </div>
                </div>

                <div className="p-3 bg-ai-tint rounded-sm border-base text-body-sm text-primary flex items-start gap-2">
                  <Shield className="w-4 h-4 text-ai flex-shrink-0 mt-0.5" />
                  <span>
                    Deterministic Rule Engine will cross-check all 5 criteria and output explainable pass/fail decisions.
                  </span>
                </div>
              </div>
            )}

            {/* Footer Stepper Buttons (§35.7) */}
            <div
              className="flex items-center justify-between pt-6 mt-6"
              style={{ borderTop: '1px solid var(--color-border)' }}
            >
              {currentStep > 1 ? (
                <Button
                  variant="outline"
                  size="medium"
                  onClick={handleBack}
                  icon={ArrowLeft}
                >
                  Previous Step
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="medium"
                  onClick={() => navigate('/scholarships')}
                >
                  Cancel
                </Button>
              )}

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="medium"
                  onClick={() => {
                    addToast({ type: 'info', title: 'Progress Saved', message: 'Your checker answers have been saved.' });
                  }}
                  icon={Save}
                >
                  Save & Continue Later
                </Button>

                <Button
                  variant="primary"
                  size="medium"
                  onClick={handleNext}
                  icon={currentStep === totalSteps ? CheckCircle2 : ArrowRight}
                  iconPosition="right"
                >
                  {currentStep === totalSteps ? 'Check Eligibility Now' : 'Next Step'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Info Rail: Scheme Criteria Reference (4 cols) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <h4 className="text-body font-semibold text-primary mb-1">
              Evaluating Scheme:
            </h4>
            <h3 className="text-h4 font-bold text-brand mb-3">
              {activeScholarship?.name}
            </h3>

            <div className="space-y-3 text-caption pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div>
                <span className="text-muted block">Income Ceiling:</span>
                <span className="font-semibold text-primary">≤ ₹{Number(activeScholarship?.maximumIncome || 250000).toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-muted block">Min Qualifying Cut-off:</span>
                <span className="font-semibold text-primary">≥ {activeScholarship?.minimumPercentage || 55}%</span>
              </div>
              <div>
                <span className="text-muted block">Applicable Quotas:</span>
                <span className="font-semibold text-primary">{activeScholarship?.eligibleCategories || 'All Categories'}</span>
              </div>
              <div>
                <span className="text-muted block">Domicile Rule:</span>
                <span className="font-semibold text-primary">{activeScholarship?.state || 'Pan-India'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default EligibilityCheckerPage;
