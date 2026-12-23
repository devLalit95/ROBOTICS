import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldCheck,
  FileText,
  ArrowRight,
  Download,
  RotateCcw,
  Sparkles,
  ExternalLink,
  Bot
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Breadcrumbs from '../components/navigation/Breadcrumbs';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import EligibilityCard from '../components/eligibility/EligibilityCard';
import ConfidenceIndicator from '../components/eligibility/ConfidenceIndicator';
import { useToast } from '../context/ToastContext';
import scholarshipService from '../services/scholarshipService';
import studentProfileService from '../services/studentProfileService';
import applicationService from '../services/applicationService';

/**
 * EligibilityResultPage conforming to design.md §35.8 and SRS §20, §21
 */
const EligibilityResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [scholarship, setScholarship] = useState(null);
  const [profile, setProfile] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [isPreparingApp, setIsPreparingApp] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [sch, prof] = await Promise.all([
          scholarshipService.getScholarshipById(id || '1'),
          studentProfileService.getProfile(),
        ]);
        setScholarship(sch);
        setProfile(prof);

        // Run deterministic evaluation
        const evalResult = scholarshipService.evaluateEligibility(prof, sch);
        setEvaluation(evalResult);
      } catch (err) {
        console.error('Failed to run eligibility evaluation:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleStartApplication = async () => {
    setIsPreparingApp(true);
    try {
      const newApp = await applicationService.createApplication(scholarship, profile);
      addToast({
        type: 'success',
        title: 'Application Prepared',
        message: 'Application payload generated and queued for UiPath RPA worker.',
      });
      navigate('/applications');
    } catch (e) {
      addToast({ type: 'error', title: 'Error', message: 'Failed to create application draft.' });
    } finally {
      setIsPreparingApp(false);
    }
  };

  const handleExportReport = () => {
    const reportData = {
      scholarship: scholarship?.name,
      applicant: profile?.fullName,
      status: evaluation?.status,
      timestamp: new Date().toISOString(),
      criteria: evaluation?.criteriaResults,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Eligibility_Report_${scholarship?.id || 1}.json`;
    a.click();
    addToast({
      type: 'success',
      title: 'Report Downloaded',
      message: 'Comprehensive eligibility report exported.',
    });
  };

  if (isLoading || !evaluation) {
    return (
      <AppShell title="Eligibility Results">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Evaluating criteria against rule engine...</p>
        </div>
      </AppShell>
    );
  }

  const isEligible = evaluation.isEligible;
  const passCount = evaluation.matchedConditionsCount;
  const totalCount = evaluation.totalConditionsCount;

  const breadcrumbs = [
    { label: 'Scholarships', path: '/scholarships' },
    { label: scholarship.name, path: `/scholarships/${id}` },
    { label: 'Eligibility Results', path: `/eligibility/result/${id}` },
  ];

  return (
    <AppShell title="Eligibility Results">
      <Breadcrumbs items={breadcrumbs} />

      {/* 1. Large Status Banner (§35.8) */}
      <div
        className="card mb-6"
        style={{
          borderLeft: `4px solid var(--color-${isEligible ? 'success' : 'error'})`,
          padding: 'var(--space-6, 24px)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: isEligible ? 'var(--color-success-tint)' : 'var(--color-error-tint)',
                color: isEligible ? 'var(--color-success)' : 'var(--color-error)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isEligible ? <CheckCircle2 className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <StatusBadge
                  status={isEligible ? 'eligible' : 'not_eligible'}
                  label={isEligible ? 'POTENTIALLY ELIGIBLE' : 'NOT ELIGIBLE'}
                  size="large"
                />

                {/* Verified by Rule Engine Chip (§18) */}
                <div
                  className="flex items-center gap-1.5 px-2.5 py-1 text-caption font-semibold"
                  style={{
                    backgroundColor: 'var(--color-ai-tint)',
                    color: 'var(--color-ai)',
                    borderRadius: 'var(--radius-pill)',
                  }}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Verified by Deterministic Rule Engine</span>
                </div>
              </div>

              <h1 className="text-h2 font-bold text-primary mb-1">
                {scholarship.name}
              </h1>

              <p className="text-body-sm text-secondary">
                Matched <strong>{passCount} of {totalCount}</strong> eligibility conditions for applicant{' '}
                <strong>{profile.fullName}</strong>.
              </p>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="medium"
              onClick={handleExportReport}
              icon={Download}
            >
              Export Report
            </Button>

            {isEligible ? (
              <Button
                variant="primary"
                size="medium"
                loading={isPreparingApp}
                onClick={handleStartApplication}
                icon={ArrowRight}
                iconPosition="right"
              >
                Start Application
              </Button>
            ) : (
              <Button
                variant="primary"
                size="medium"
                onClick={() => navigate('/scholarships')}
              >
                Find Other Scholarships
              </Button>
            )}
          </div>
        </div>

        {/* Confidence & Traceability Row (§18, §31) */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <ConfidenceIndicator level="High" />

          <div className="text-caption text-muted">
            Source: <strong>{evaluation.sourceDocument}</strong> (Page {evaluation.sourcePage})
          </div>
        </div>
      </div>

      {/* 2. Main Two-Column Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: EligibilityCard List with Explainability (§18 & SRS §21) */}
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <h3 className="text-h3 font-semibold text-primary">
                  Criteria Evaluation Breakdown
                </h3>
                <p className="text-body-sm text-secondary">
                  Each parameter checked against deterministic rule parameters
                </p>
              </div>

              <span className="text-caption font-semibold text-brand">
                {passCount} / {totalCount} Passed
              </span>
            </div>

            <div className="space-y-3">
              {evaluation.criteriaResults.map((item, idx) => (
                <EligibilityCard
                  key={idx}
                  criterionName={item.criterionName}
                  requiredValue={item.requiredValue}
                  studentValue={item.studentValue}
                  isPassed={item.isPassed}
                  explanation={item.explanation}
                  isRuleVerified={item.isRuleVerified}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Required Documents & Application Preparation Tools (4 cols) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          {/* Required Documents Card (§24) */}
          <div className="card mb-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-brand" />
              <h4 className="text-body font-semibold text-primary">
                Mandatory Documents
              </h4>
            </div>

            <p className="text-caption text-secondary mb-3">
              These certificates must be present in your profile for portal validation:
            </p>

            <div className="space-y-2 mb-4">
              {[
                { name: 'Income Certificate (Tehsildar)', status: 'ready' },
                { name: 'Caste Certificate (OBC)', status: 'ready' },
                { name: 'Class 10th & 12th Marksheet', status: 'ready' },
                { name: 'Current College ID Card', status: 'ready' },
                { name: 'Aadhaar Seeded Bank Account', status: 'ready' },
                { name: 'Domicile Certificate', status: 'missing' },
              ].map((doc, dIdx) => (
                <div
                  key={dIdx}
                  className="flex items-center justify-between p-2 rounded-sm text-caption"
                  style={{
                    backgroundColor: doc.status === 'ready' ? 'var(--color-surface-sunken)' : 'var(--color-warning-tint)',
                  }}
                >
                  <span className="font-medium text-primary">{doc.name}</span>
                  {doc.status === 'ready' ? (
                    <span className="text-success font-semibold">✓ Verified</span>
                  ) : (
                    <span className="text-warning font-semibold">⚠ Missing</span>
                  )}
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              size="small"
              className="w-full"
              onClick={() => navigate('/documents')}
            >
              Upload Missing Documents
            </Button>
          </div>

          {/* RPA Preparation Callout */}
          <div
            className="card"
            style={{
              backgroundColor: 'var(--color-surface-sunken)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Bot className="w-4 h-4 text-warning" />
              <h4 className="text-body font-semibold text-primary">
                UiPath Automation Ready
              </h4>
            </div>
            <p className="text-caption text-secondary mb-3">
              Once you click "Start Application", the system aggregates all verified data into a structured Excel/JSON package for the UiPath bot to auto-fill the simulated government portal.
            </p>

            <Button
              variant="primary"
              size="medium"
              className="w-full"
              onClick={handleStartApplication}
              loading={isPreparingApp}
            >
              Prepare Application Packet
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default EligibilityResultPage;
