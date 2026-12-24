import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, HelpCircle, ShieldCheck, ArrowLeft, FileText } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import EvaluationResult from '../components/scholarships/EvaluationResult';
import ScholarshipStatusBadge from '../components/scholarships/ScholarshipStatusBadge';
import { catalogRequest } from '../services/catalogApi';
import { formatDate } from '../components/scholarships/labels';

const STATUS_META = {
  POTENTIALLY_ELIGIBLE: { label: 'POTENTIALLY ELIGIBLE', variant: 'success', icon: CheckCircle2 },
  NOT_ELIGIBLE: { label: 'NOT ELIGIBLE', variant: 'error', icon: XCircle },
  MORE_INFORMATION_REQUIRED: { label: 'MORE INFORMATION REQUIRED', variant: 'warning', icon: HelpCircle },
  MANUAL_VERIFICATION_REQUIRED: { label: 'MANUAL VERIFICATION REQUIRED', variant: 'info', icon: ShieldCheck },
};

/**
 * Eligibility Result — runs the real eligibility engine for a published
 * scholarship version against the student's saved profile.
 */
const EligibilityResultPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPreparingApp, setIsPreparingApp] = useState(false);
  const [applicationType, setApplicationType] = useState('FRESH');

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setIsLoading(true);
      setError('');
      try {
        const scholarship = await catalogRequest(`/scholarships/${encodeURIComponent(id)}`, { signal: controller.signal });
        setDetail(scholarship);
        const result = await catalogRequest('/eligibility/evaluate', {
          method: 'POST',
          signal: controller.signal,
          body: { versionId: scholarship.versionId, applicationType: null },
        });
        setEvaluation(result);
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };
    run();
    return () => controller.abort();
  }, [id]);

  const handleStartApplication = async () => {
    setIsPreparingApp(true);
    try {
      const draft = await catalogRequest('/applications', {
        method: 'POST',
        body: { versionId: detail.versionId, applicationType },
      });
      navigate(`/applications/${draft.id}`);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setIsPreparingApp(false);
    }
  };

  if (isLoading) {
    return (
      <AppShell title="Eligibility Results">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Evaluating criteria against the rule engine...</p>
        </div>
      </AppShell>
    );
  }

  if (error || !detail || !evaluation) {
    return (
      <AppShell title="Eligibility Results">
        <div className="card" role="alert">
          <p className="text-error" style={{ margin: 0 }}>{error || 'Evaluation unavailable.'}</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate('/eligibility')}>Back to checker</Button>
        </div>
      </AppShell>
    );
  }

  const meta = STATUS_META[evaluation.eligibilityStatus] ?? STATUS_META.MORE_INFORMATION_REQUIRED;
  const Icon = meta.icon;
  const isEligible = evaluation.eligibilityStatus === 'POTENTIALLY_ELIGIBLE';

  return (
    <AppShell title="Eligibility Results">
      {/* Status banner */}
      <div className="card mb-6" style={{ borderLeft: `4px solid var(--color-${meta.variant === 'success' ? 'success' : meta.variant === 'error' ? 'error' : meta.variant === 'warning' ? 'warning' : 'info'})`, padding: 'var(--space-6, 24px)' }}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: `var(--color-${meta.variant}-tint, var(--color-surface-sunken))`,
                color: `var(--color-${meta.variant}, var(--color-text-secondary))`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`status-badge status-badge--${meta.variant}`} style={{ fontSize: '0.75rem', padding: '4px 10px' }}>
                  <span className="dot" />{meta.label}
                </span>
                <span className="text-caption text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified by rule engine · as of {formatDate(evaluation.asOf)}
                </span>
              </div>
              <h1 className="text-h2 font-bold text-primary mb-1">{detail.policy.title}</h1>
              <p className="text-body-sm text-secondary">
                {detail.policy.provider} · Academic year {detail.policy.academicYear} · Deadline {formatDate(detail.policy.deadline)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => navigate('/eligibility')} icon={ArrowLeft}>
              Re-check
            </Button>
            {isEligible && (
              <>
                <select
                  className="select"
                  aria-label="Application type"
                  value={applicationType}
                  onChange={(e) => setApplicationType(e.target.value)}
                  style={{ width: 'auto', height: '40px' }}
                >
                  <option value="FRESH">Fresh application</option>
                  <option value="RENEWAL">Renewal</option>
                </select>
                <Button variant="primary" loading={isPreparingApp} onClick={handleStartApplication} icon={FileText}>
                  Start Application Draft
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card">
            <h3 className="text-h3 font-semibold text-primary mb-1">Criteria Evaluation</h3>
            <p className="text-body-sm text-secondary mb-4">
              Each condition evaluated against your saved profile with its cited source.
            </p>
            <EvaluationResult evaluation={evaluation} documents={detail.documents} />
          </div>
        </div>

        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card">
            <h4 className="text-body font-semibold text-primary mb-3">Scholarship Status</h4>
            <ScholarshipStatusBadge availability={detail.availability} provenance={detail.policy.provenance} />
            <dl className="text-body-sm mt-4 space-y-2" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
              <div className="flex justify-between"><dt className="text-muted">Deadline</dt><dd className="font-medium">{formatDate(detail.policy.deadline)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Opens</dt><dd className="font-medium">{formatDate(detail.policy.startDate)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Version</dt><dd className="font-medium">Rev {detail.revision}</dd></div>
              {detail.reviewStale && (
                <p className="text-warning" role="status">Source review may be outdated.</p>
              )}
            </dl>
            <Button variant="outline" size="small" className="w-full mt-4" onClick={() => navigate(`/scholarships/${id}`)}>
              View Scholarship Details
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default EligibilityResultPage;
