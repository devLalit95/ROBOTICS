import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Bookmark, ExternalLink, FileCheck2,
  IndianRupee, Landmark, ListChecks, CalendarDays, ShieldCheck, Sparkles,
} from 'lucide-react';
import Button from '../ui/Button';
import GuidelineFiles from '../catalog/GuidelineFiles';
import EvaluationResult from './EvaluationResult';
import ScholarshipStatusBadge from './ScholarshipStatusBadge';
import { catalogRequest } from '../../services/catalogApi';
import {
  describeCode, formatDate, formatRuleValue, providerTypeLabel,
} from './labels';

const STATUS_META = {
  POTENTIALLY_ELIGIBLE: { label: 'Potentially eligible', variant: 'success' },
  NOT_ELIGIBLE: { label: 'Not eligible', variant: 'error' },
  MORE_INFORMATION_REQUIRED: { label: 'More information required', variant: 'warning' },
  MANUAL_VERIFICATION_REQUIRED: { label: 'Manual verification required', variant: 'info' },
};

const RULE_GROUPS = [
  { title: 'Income limit', fields: ['annualFamilyIncome'] },
  { title: 'Category', fields: ['category'] },
  { title: 'Age', fields: ['ageYears', 'dateOfBirth'] },
  { title: 'Education level', fields: ['educationLevel'] },
  { title: 'Domicile', fields: ['domicileState', 'residenceState'] },
  { title: 'Academic performance', fields: ['tenthPercent', 'twelfthPercent', 'graduationPercent', 'currentPercent', 'currentCgpa', 'cgpaScale'] },
];

function flattenRules(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (node.field || node.operator === 'MANUAL' || node.operator === 'ALWAYS_TRUE') out.push(node);
  (node.conditions ?? []).forEach((child) => flattenRules(child, out));
  return out;
}

function ruleSummaryText(rule) {
  if (rule.label) return rule.label;
  const parts = [describeCode(rule.operator)];
  if (rule.field) parts.push(rule.field);
  if (rule.value !== undefined && rule.value !== null) parts.push(formatRuleValue(rule.field, rule.value));
  return parts.join(' · ');
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="card space-y-3">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0 }}>
        {Icon && <Icon className="w-4 h-4" style={{ color: 'var(--color-primary)' }} />}
        {title}
      </h3>
      {children}
    </section>
  );
}

export default function ScholarshipDetails({ detail }) {
  const navigate = useNavigate();
  const { policy, documents = [] } = detail;

  const [saved, setSaved] = useState(detail.saved);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [evalError, setEvalError] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [applicationType, setApplicationType] = useState('');
  const [creatingDraft, setCreatingDraft] = useState(false);
  const [applicationError, setApplicationError] = useState('');

  const rules = useMemo(() => flattenRules(policy.rulesJson), [policy.rulesJson]);
  const groupedRules = useMemo(() => {
    const groups = RULE_GROUPS.map((group) => ({
      ...group,
      rules: rules.filter((rule) => group.fields.includes(rule.field)),
    })).filter((group) => group.rules.length > 0);
    const known = new Set(RULE_GROUPS.flatMap((group) => group.fields));
    const rest = rules.filter((rule) => !known.has(rule.field));
    if (rest.length > 0) groups.push({ title: 'Other requirements', fields: [], rules: rest });
    return groups;
  }, [rules]);

  async function runEvaluation() {
    setIsEvaluating(true);
    setEvalError('');
    try {
      const result = await catalogRequest('/eligibility/evaluate', {
        method: 'POST',
        body: { versionId: detail.versionId, applicationType: applicationType || null },
      });
      setEvaluation(result);
    } catch (failure) {
      setEvalError(failure.message);
    } finally {
      setIsEvaluating(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(runEvaluation, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.versionId]);

  async function toggleSaved() {
    setSaving(true);
    setSaveError('');
    try {
      await catalogRequest(`/saved/${detail.id}`, { method: saved ? 'DELETE' : 'PUT' });
      setSaved(!saved);
    } catch (failure) {
      setSaveError(failure.message);
    } finally {
      setSaving(false);
    }
  }

  async function startDraft() {
    setCreatingDraft(true);
    setApplicationError('');
    try {
      const draft = await catalogRequest('/applications', {
        method: 'POST',
        body: { versionId: detail.versionId, applicationType },
      });
      navigate(`/applications/${draft.id}`);
    } catch (failure) {
      setApplicationError(failure.message);
    } finally {
      setCreatingDraft(false);
    }
  }

  const goBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/scholarships');
  };

  const statusMeta = evaluation ? STATUS_META[evaluation.eligibilityStatus] : null;

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3, 12px)' }}>
        <Button variant="outline" icon={ArrowLeft} onClick={goBack}>Back to Scholarships</Button>
        <Button variant="outline" loading={saving} onClick={toggleSaved}>
          <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Saved' : 'Save Scholarship'}
        </Button>
        {policy.officialApplicationUrl ? (
          <Button variant="primary" onClick={() => window.open(policy.officialApplicationUrl, '_blank', 'noopener,noreferrer')}>
            <ExternalLink className="w-4 h-4" /> Apply on Official Website
          </Button>
        ) : null}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          <label className="form-label" htmlFor="details-application-type" style={{ margin: 0 }}>Application type</label>
          <select className="select" id="details-application-type" style={{ width: 'auto', height: '36px' }}
            value={applicationType} onChange={(event) => setApplicationType(event.target.value)}>
            <option value="">Unspecified</option>
            <option value="FRESH">Fresh</option>
            <option value="RENEWAL">Renewal</option>
          </select>
          <Button variant="secondary" disabled={!applicationType} loading={creatingDraft} onClick={startDraft}>
            Start application draft
          </Button>
        </div>
      </div>
      {saveError && <p role="alert" className="text-error">{saveError}</p>}
      {applicationError && <p role="alert" className="text-error">{applicationError}</p>}

      {/* Overview */}
      <section className="card space-y-3">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-4, 16px)', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0 }}>{policy.title}</h2>
            <p className="text-body text-secondary" style={{ margin: '6px 0 0', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Landmark className="w-4 h-4" />
              {policy.provider} · {providerTypeLabel(policy.providerType)} · Academic year {policy.academicYear}
            </p>
          </div>
          <ScholarshipStatusBadge availability={detail.availability} provenance={policy.provenance} />
        </div>
        {policy.summary && <p className="text-body" style={{ margin: 0 }}>{policy.summary}</p>}
        {policy.description && <p className="text-body text-secondary" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{policy.description}</p>}
        {policy.provenance === 'DEMO' && (
          <p className="text-body-sm" style={{ margin: 0 }}>
            <strong>Demo policy</strong> — synthetic data for evaluation purposes.{policy.demoReferenceText ? ` ${policy.demoReferenceText}` : ''}
          </p>
        )}
        {detail.reviewStale && (
          <p className="text-body-sm text-warning" role="status">
            Source review may be outdated — verify details against the official guideline before applying.
          </p>
        )}
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {/* Financial benefits */}
        <Section icon={IndianRupee} title="Financial Benefits">
          {policy.benefitText ? (
            <p className="text-body" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{policy.benefitText}</p>
          ) : (
            <p className="text-body-sm text-muted" style={{ margin: 0 }}>Benefit details are not specified in the published policy.</p>
          )}
        </Section>

        {/* Important dates */}
        <Section icon={CalendarDays} title="Important Dates">
          <dl className="text-body-sm" style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 16px', margin: 0 }}>
            <dt className="text-muted">Application opens</dt>
            <dd style={{ margin: 0 }}>{formatDate(policy.startDate)}</dd>
            <dt className="text-muted">Application deadline</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{formatDate(policy.deadline)}</dd>
            {policy.sourceReviewedAt && (
              <>
                <dt className="text-muted">Source reviewed</dt>
                <dd style={{ margin: 0 }}>{formatDate(policy.sourceReviewedAt)}</dd>
              </>
            )}
          </dl>
        </Section>
      </div>

      {/* Eligibility criteria */}
      <Section icon={ShieldCheck} title="Eligibility Criteria">
        {groupedRules.length === 0 ? (
          <p className="text-body-sm text-muted" style={{ margin: 0 }}>No machine-readable criteria are published for this scholarship.</p>
        ) : (
          <div className="space-y-4">
            {groupedRules.map((group) => (
              <div key={group.title}>
                <h4 className="text-body-sm" style={{ margin: '0 0 6px', color: 'var(--color-text-secondary)' }}>{group.title}</h4>
                <ul style={{ margin: 0, paddingLeft: 'var(--space-5, 20px)' }}>
                  {group.rules.map((rule) => (
                    <li key={rule.id ?? rule.label} className="text-body-sm" style={{ marginBottom: 4 }}>
                      {ruleSummaryText(rule)}
                      {rule.source && (
                        <span className="text-muted"> · {rule.source.title}{rule.source.section ? `, ${rule.source.section}` : ''}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Required documents */}
      <Section icon={FileCheck2} title="Required Documents">
        {policy.documentRequirements?.length > 0 ? (
          <ul style={{ margin: 0, paddingLeft: 'var(--space-5, 20px)' }}>
            {policy.documentRequirements.map((item) => (
              <li key={item.documentTypeCode} className="text-body-sm" style={{ marginBottom: 4 }}>
                {item.label}{' '}
                <span className="text-muted">({item.required ? 'Required' : 'Optional'})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-body-sm text-muted" style={{ margin: 0 }}>No document checklist was published for this scholarship.</p>
        )}
        <GuidelineFiles documents={documents} />
      </Section>

      {/* Application process */}
      <Section icon={ListChecks} title="Application Process">
        <ol className="text-body-sm" style={{ margin: 0, paddingLeft: 'var(--space-5, 20px)' }}>
          <li style={{ marginBottom: 4 }}>Review the eligibility criteria and required documents above.</li>
          <li style={{ marginBottom: 4 }}>Complete your student profile so eligibility can be evaluated accurately.</li>
          <li style={{ marginBottom: 4 }}>Optionally start an application draft here to track document readiness.</li>
          <li>Submit your application on the official portal{policy.deadline ? ` before ${formatDate(policy.deadline)}` : ''}.</li>
        </ol>
        {policy.officialApplicationUrl && (
          <p style={{ margin: 0 }}>
            <a href={policy.officialApplicationUrl} target="_blank" rel="noreferrer">
              {policy.officialApplicationUrl} <ExternalLink className="w-3 h-3" style={{ display: 'inline' }} />
            </a>
          </p>
        )}
      </Section>

      {/* Official sources */}
      <Section icon={Landmark} title="Official Sources">
        <ul className="text-body-sm" style={{ margin: 0, paddingLeft: 'var(--space-5, 20px)' }}>
          {policy.sourceTitle && (
            <li style={{ marginBottom: 4 }}>
              {policy.sourceUrl ? (
                <a href={policy.sourceUrl} target="_blank" rel="noreferrer">{policy.sourceTitle}</a>
              ) : policy.sourceTitle}
              {policy.sourceReviewedAt && <span className="text-muted"> · reviewed {formatDate(policy.sourceReviewedAt)}</span>}
            </li>
          )}
          {policy.officialApplicationUrl && (
            <li style={{ marginBottom: 4 }}>
              <a href={policy.officialApplicationUrl} target="_blank" rel="noreferrer">Official application portal</a>
            </li>
          )}
          {documents.length === 0 && !policy.sourceTitle && !policy.officialApplicationUrl && (
            <li className="text-muted">No official sources were published for this scholarship.</li>
          )}
        </ul>
      </Section>

      {/* Eligibility status */}
      <Section icon={Sparkles} title="Your Eligibility">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3, 12px)', flexWrap: 'wrap' }}>
          <Button variant="primary" loading={isEvaluating} onClick={runEvaluation}>
            {evaluation ? 'Re-check My Eligibility' : 'Check My Eligibility'}
          </Button>
          {statusMeta && (
            <span className={`status-badge status-badge--${statusMeta.variant}`}>
              <span className="dot" />{statusMeta.label}
            </span>
          )}
        </div>
        {evalError && <p role="alert" className="text-error text-body-sm">{evalError}</p>}
        {evaluation && <EvaluationResult evaluation={evaluation} documents={documents} />}
        {!evaluation && !isEvaluating && !evalError && (
          <p className="text-body-sm text-muted" style={{ margin: 0 }}>
            Eligibility is evaluated automatically against your student profile.
          </p>
        )}
      </Section>
    </div>
  );
}
