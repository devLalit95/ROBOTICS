import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Users,
  FileText,
  AlertTriangle,
  Clock,
  ArrowRight,
  PlusCircle,
  ClipboardList,
  BookOpen,
  UserCog,
  Bot,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import { StatCard } from '../components/ui/Card';
import { catalogRequest } from '../services/catalogApi';
import { formatDate } from '../components/scholarships/labels';

const AVAILABILITY_ORDER = ['OPEN', 'UPCOMING', 'CLOSED', 'UNKNOWN'];
const AVAILABILITY_LABELS = { OPEN: 'Open', UPCOMING: 'Upcoming', CLOSED: 'Closed', UNKNOWN: 'Unknown' };

/**
 * Admin Dashboard — operational overview for administrators.
 * Data: GET /api/v1/admin/overview + published catalog availability counts.
 */
const AdminDashboardPage = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    catalogRequest('/admin/overview', { signal })
      .then(setOverview)
      .catch((failure) => {
        if (!signal.aborted) setError(failure.message);
      });
    catalogRequest('/scholarships?size=100', { signal })
      .then((data) => {
        const counts = { OPEN: 0, UPCOMING: 0, CLOSED: 0, UNKNOWN: 0 };
        (data.items ?? []).forEach((item) => {
          counts[item.availability] = (counts[item.availability] ?? 0) + 1;
        });
        setAvailability(counts);
      })
      .catch(() => setAvailability(null));
    return () => controller.abort();
  }, []);

  const quickActions = [
    { label: 'New Scholarship Draft', icon: PlusCircle, onClick: () => navigate('/admin/scholarships') },
    { label: 'Review Eligibility Rules', icon: ClipboardList, onClick: () => navigate('/admin/rules') },
    { label: 'Manage Users', icon: UserCog, onClick: () => navigate('/admin/users') },
    { label: 'Audit Logs', icon: BookOpen, onClick: () => navigate('/admin/audit') },
  ];

  const recentEvents = overview?.recentAuditEvents ?? [];

  return (
    <AppShell title="Admin Dashboard">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-h1 font-semibold text-text-primary mb-1">Admin Dashboard</h1>
          <p className="text-body text-text-secondary">
            Scholarship catalog operations, users, and system health at a glance.
          </p>
        </div>
      </div>

      {error && <p role="alert" className="text-error mb-4">{error}</p>}
      {!overview && !error && <p role="status" className="text-secondary">Loading overview…</p>}

      {overview && (
        <>
          {/* Stat row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              label="Published Versions"
              value={overview.publishedVersions}
              subtext="Live scholarship policies"
              icon={Award}
              onClick={() => navigate('/admin/scholarships')}
            />
            <StatCard
              label="Draft Versions"
              value={overview.draftVersions}
              subtext="Pending review / approval"
              icon={Clock}
              onClick={() => navigate('/admin/scholarships')}
            />
            <StatCard
              label="Registered Students"
              value={overview.studentCount}
              subtext="Active student accounts"
              icon={Users}
              onClick={() => navigate('/admin/users')}
            />
            <StatCard
              label="Application Drafts"
              value={overview.applicationDraftCount}
              subtext="Student preparation records"
              icon={FileText}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: scholarship availability + ingestion errors */}
            <div style={{ gridColumn: 'span 8 / span 8' }} className="space-y-6">
              <div className="card">
                <div className="flex items-center justify-between mb-4 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <h3 className="text-h4 font-semibold text-primary">Published Scholarships by Status</h3>
                  <Button variant="outline" size="small" onClick={() => navigate('/admin/scholarships')}>
                    Manage schemes
                  </Button>
                </div>
                {availability ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {AVAILABILITY_ORDER.map((key) => (
                      <div key={key} className="text-center p-3 rounded-sm" style={{ backgroundColor: 'var(--color-surface-sunken)' }}>
                        <div className="text-h2 font-bold text-primary">{availability[key] ?? 0}</div>
                        <div className="text-caption text-muted">{AVAILABILITY_LABELS[key]}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-body-sm text-muted">Availability breakdown unavailable.</p>
                )}
              </div>

              {(overview.ingestionErrors?.length > 0 || overview.failedDocuments > 0) && (
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-4 h-4 text-warning" />
                    <h3 className="text-h4 font-semibold text-primary">
                      Guideline Ingestion Issues ({overview.failedDocuments})
                    </h3>
                  </div>
                  <ul className="space-y-2">
                    {(overview.ingestionErrors ?? []).map((err) => (
                      <li key={err.documentId} className="text-body-sm flex justify-between gap-3 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <span className="text-primary font-medium">{err.displayName}</span>
                        <span className="text-muted text-right">{err.indexError || 'Indexing failed'} · {formatDate(err.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline" size="small" className="mt-3" onClick={() => navigate('/admin/scholarships')}>
                    Review in catalog
                  </Button>
                </div>
              )}

              {/* Recent administrative activity */}
              <div className="card">
                <div className="flex items-center justify-between mb-4 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <h3 className="text-h4 font-semibold text-primary">Recent Administrative Activity</h3>
                  <Button variant="outline" size="small" onClick={() => navigate('/admin/audit')}>
                    View all audit logs
                  </Button>
                </div>
                {recentEvents.length === 0 ? (
                  <p className="text-body-sm text-muted">No administrative events recorded yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {recentEvents.slice(0, 8).map((event) => (
                      <li key={event.id} className="flex items-start justify-between gap-3 text-body-sm pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <div>
                          <span className="font-medium text-primary">{event.action}</span>
                          <span className="text-muted"> · {event.actorEmail || 'system'}</span>
                          {event.detail && <span className="text-secondary"> — {event.detail}</span>}
                        </div>
                        <span className="text-caption text-muted whitespace-nowrap">{formatDate(event.createdAt)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Right: quick actions + rules overview */}
            <div style={{ gridColumn: 'span 4 / span 4' }} className="space-y-6">
              <div className="card">
                <h3 className="text-h4 font-semibold text-primary mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.label}
                      onClick={action.onClick}
                      className="w-full flex items-center gap-3 p-3 rounded-sm text-left transition-colors"
                      style={{ backgroundColor: 'var(--color-surface-sunken)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-primary-tint)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-surface-sunken)'; }}
                    >
                      <action.icon className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-body-sm font-medium text-primary flex-1">{action.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-muted" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="text-h4 font-semibold text-primary mb-3">Eligibility Rules Overview</h3>
                <dl className="text-body-sm space-y-2" style={{ borderTop: '1px solid var(--color-border)', paddingTop: 'var(--space-3)' }}>
                  <div className="flex justify-between"><dt className="text-muted">Published policies</dt><dd className="font-medium">{overview.publishedVersions}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Draft / in-review</dt><dd className="font-medium">{overview.draftVersions}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted">Documents needing re-index</dt><dd className="font-medium">{overview.failedDocuments}</dd></div>
                </dl>
                <Button variant="outline" size="small" className="w-full mt-4" onClick={() => navigate('/admin/rules')}>
                  Open rule builder
                </Button>
              </div>

              <div className="card">
                <div className="flex items-center gap-2 mb-2">
                  <Bot className="w-4 h-4 text-muted" />
                  <h4 className="text-body font-semibold text-primary">Automation</h4>
                </div>
                <p className="text-body-sm text-secondary mb-3">
                  RPA runs and portal automation status.
                </p>
                <Button variant="outline" size="small" className="w-full" onClick={() => navigate('/admin/rpa')}>
                  RPA Automation
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
};

export default AdminDashboardPage;
