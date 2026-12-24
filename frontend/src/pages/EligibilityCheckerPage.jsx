import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, IndianRupee, User } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import ScholarshipStatusBadge from '../components/scholarships/ScholarshipStatusBadge';
import { useProfile } from '../context/ProfileContext';
import { catalogRequest } from '../services/catalogApi';
import { formatDate, money } from '../components/scholarships/labels';

/**
 * Eligibility Checker — selects a published scholarship and runs the real
 * eligibility engine against the student's saved profile.
 */
const EligibilityCheckerPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { view, hasProfile, completionPercentage } = useProfile();

  const [scholarships, setScholarships] = useState(null);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(id || '');

  useEffect(() => {
    const controller = new AbortController();
    catalogRequest('/scholarships?size=50', { signal: controller.signal })
      .then((data) => {
        setScholarships(data.items ?? []);
        setSelectedId((current) => current || data.items?.[0]?.id || '');
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, []);

  const selected = scholarships?.find((item) => item.id === selectedId) ?? null;
  const profileComplete = hasProfile && (completionPercentage ?? 0) >= 50;

  return (
    <AppShell title="Eligibility Checker">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card space-y-5">
            <div>
              <h3 className="text-h3 font-semibold text-primary mb-1">
                Check Your Eligibility
              </h3>
              <p className="text-body-sm text-secondary">
                Pick a published scholarship. The deterministic rule engine evaluates it against your saved student profile.
              </p>
            </div>

            <Select
              label="Scholarship Scheme"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              options={(scholarships ?? []).map((item) => ({
                value: item.id,
                label: `${item.title} — ${item.provider}`,
              }))}
              required
            />

            {selected && (
              <div
                style={{
                  backgroundColor: 'var(--color-surface-sunken)',
                  borderRadius: 'var(--radius-sm, 4px)',
                  padding: 'var(--space-4, 16px)',
                }}
                className="space-y-2 text-body-sm"
              >
                <div className="flex justify-between">
                  <span className="text-muted">Provider:</span>
                  <strong className="text-primary">{selected.provider}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status:</span>
                  <ScholarshipStatusBadge availability={selected.availability} provenance={selected.provenance} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Deadline:</span>
                  <strong className="text-primary">{formatDate(selected.deadline)}</strong>
                </div>
              </div>
            )}

            {!hasProfile && (
              <p className="text-body-sm" role="status">
                You haven't saved a student profile yet — the engine will report missing information.{' '}
                <a href="/profile">Complete your profile</a> for accurate results.
              </p>
            )}
            {hasProfile && !profileComplete && (
              <p className="text-body-sm text-warning" role="status">
                Your profile is only {completionPercentage}% complete — some criteria may come back as "needs information".{' '}
                <a href="/profile">Improve completeness</a>.
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
              <Button variant="outline" onClick={() => navigate('/scholarships')}>
                Cancel
              </Button>
              <Button
                variant="primary"
                disabled={!selectedId}
                onClick={() => navigate(`/eligibility/result/${selectedId}`)}
                icon={ArrowRight}
                iconPosition="right"
              >
                Check Eligibility Now
              </Button>
            </div>
          </div>
        </div>

        {/* Right rail: profile snapshot used by the engine */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <h4 className="text-body font-semibold text-primary mb-3">Profile Used For Evaluation</h4>
            {view ? (
              <div className="space-y-3 text-caption" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-muted" />
                  <span className="font-medium text-primary">{view.fullName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 text-muted" />
                  <span className="text-secondary">{view.course || 'No course'} · {view.institution || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <IndianRupee className="w-3.5 h-3.5 text-muted" />
                  <span className="text-secondary">
                    Income: {view.annualIncome === null || view.annualIncome === undefined ? 'not provided' : money(view.annualIncome)}
                  </span>
                </div>
                <div className="pt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <span className="text-muted block">Category:</span>
                  <span className="font-semibold text-primary">{view.category || '—'}</span>
                </div>
                <div>
                  <span className="text-muted block">Domicile:</span>
                  <span className="font-semibold text-primary">{view.domicile || view.state || '—'}</span>
                </div>
                <Button variant="outline" size="small" className="w-full mt-2" onClick={() => navigate('/profile')}>
                  Edit Profile
                </Button>
              </div>
            ) : (
              <p className="text-body-sm text-muted">
                No profile data available. The engine will treat all profile fields as missing.
              </p>
            )}
          </div>
        </div>
      </div>
      {error && <p role="alert" className="text-error">{error}</p>}
      {!scholarships && !error && <p role="status">Loading scholarships…</p>}
    </AppShell>
  );
};

export default EligibilityCheckerPage;
