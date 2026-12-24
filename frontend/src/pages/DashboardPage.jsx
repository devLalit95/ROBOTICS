import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Bookmark,
  FileText,
  Sparkles,
  ArrowRight,
  Shield,
  Calendar
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { StatCard } from '../components/ui/Card';
import Button from '../components/ui/Button';
import RecommendationList from '../components/catalog/RecommendationList';
import { catalogRequest } from '../services/catalogApi';
import { useProfile } from '../context/ProfileContext';
import { formatDate } from '../components/scholarships/labels';

/**
 * Student Dashboard conforming to design.md §35.3
 */
const DashboardPage = () => {
  const navigate = useNavigate();

  const { completionPercentage, version: profileVersion } = useProfile();
  const [deadlines, setDeadlines] = useState([]);
  const [recommendations, setRecommendations] = useState(null);
  const [recommendationError, setRecommendationError] = useState('');
  const [applicationCount, setApplicationCount] = useState(null);
  const [savedCount, setSavedCount] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    catalogRequest('/scholarships?size=50', { signal })
      .then((data) => {
        const open = (data.items ?? [])
          .filter((item) => item.availability === 'OPEN' && item.deadline)
          .sort((a, b) => a.deadline.localeCompare(b.deadline))
          .slice(0, 4)
          .map((item) => ({ ...item, daysLeft: Math.ceil((new Date(item.deadline) - Date.now()) / 86400000) }));
        setDeadlines(open);
      })
      .catch(() => setDeadlines([]));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    catalogRequest('/recommendations?size=4', { signal })
      .then(setRecommendations)
      .catch((error) => {
        if (!signal.aborted) setRecommendationError(error.message);
      });
    catalogRequest('/saved?size=1', { signal })
      .then((response) => setSavedCount(response.totalElements))
      .catch(() => {});
    catalogRequest('/applications?size=1', { signal })
      .then((response) => setApplicationCount(response.totalElements))
      .catch(() => {});
    return () => controller.abort();
  }, [profileVersion]);

  const completion = completionPercentage ?? 0;

  return (
    <AppShell title="Student Dashboard">
      {/* 1. Profile Completion Banner (§35.3 & SRS §25) */}
      {completionPercentage !== null && completion < 100 && (
        <div
          className="card mb-6"
          style={{
            backgroundColor: 'var(--color-primary-tint)',
            border: '1px solid var(--color-border)',
            padding: 'var(--space-4, 16px) var(--space-5, 20px)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  color: 'var(--color-primary)',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                {completion}%
              </div>
              <div>
                <h4 className="text-body font-semibold text-primary">
                  Complete your profile to unlock all eligible scholarships
                </h4>
                <p className="text-body-sm text-secondary">
                  Your profile is currently {completion}% complete.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="small"
              onClick={() => navigate('/profile')}
              icon={ArrowRight}
              iconPosition="right"
            >
              Complete Profile
            </Button>
          </div>
        </div>
      )}

      {/* 2. Stat Row (§35.3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Recommendations"
          value={recommendations?.totalElements ?? "—"}
          subtext="Open and upcoming opportunities"
          icon={CheckCircle2}
          onClick={() => navigate('/recommendations')}
        />
        <StatCard
          label="Upcoming Deadlines"
          value={deadlines.length > 0 ? deadlines.length : "—"}
          subtext="Open schemes, soonest first"
          icon={Clock}
          onClick={() => navigate('/scholarships?sort=deadline-asc')}
        />
        <StatCard
          label="Saved Scholarships"
          value={savedCount ?? "—"}
          subtext="Shortlisted by you"
          icon={Bookmark}
          onClick={() => navigate('/saved')}
        />
        <StatCard
          label="Application Drafts"
          value={applicationCount ?? "—"}
          subtext="Your private preparation records"
          icon={FileText}
          onClick={() => navigate('/applications')}
        />
      </div>

      {/* 3. AI Assistant Preview Card (§35.3 & SRS §22) */}
      <div
        className="card mb-6"
        style={{
          background: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-ai-tint) 100%)',
          border: '1px solid rgba(47, 122, 111, 0.25)',
          padding: 'var(--space-5, 20px)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2.5">
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--color-ai)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-h4 font-semibold text-primary">
                  Smart AI Scholarship Assistant
                </h3>
                <span className="ai-tag">RAG Powered</span>
              </div>
              <p className="text-body-sm text-secondary">
                Ask questions in plain English. Responses are retrieved from indexed official guidelines.
              </p>
            </div>
          </div>

          <Button
            variant="primary"
            size="small"
            style={{ backgroundColor: 'var(--color-ai)' }}
            onClick={() => navigate('/assistant')}
            icon={ArrowRight}
            iconPosition="right"
          >
            Open Assistant
          </Button>
        </div>

        {/* Quick prompt suggestions */}
        <div className="flex flex-wrap gap-2 pt-2">
          {[
            'What scholarships are available for MCA students?',
            'What documents are required for Post-Matric scheme?',
            'Am I eligible if my family income is ₹2.2 Lakhs?',
          ].map((prompt, pIdx) => (
            <button
              key={pIdx}
              onClick={() => navigate(`/assistant?q=${encodeURIComponent(prompt)}`)}
              className="text-caption"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-pill)',
                padding: '6px 14px',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-ai)';
                e.currentTarget.style.color = 'var(--color-ai)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.color = 'var(--color-text-secondary)';
              }}
            >
              💬 {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Main Two-Column Section: Recommended Scholarships Grid & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Recommended Scholarships (8 cols) */}
        <div className="lg:grid-cols-12" style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-h3 font-semibold text-primary">
                Recommended For You
              </h2>
              <p className="text-body-sm text-secondary">
                Based on your saved profile and current published policies
              </p>
            </div>

            <Button
              variant="outline"
              size="small"
              onClick={() => navigate('/recommendations')}
            >
              View all recommendations
            </Button>
          </div>

          {recommendationError && <p role="alert">{recommendationError}</p>}
          {!recommendations && !recommendationError && <p role="status">Checking published scholarships…</p>}
          {recommendations?.items.length === 0 && <p>No recommendations for open or upcoming policies.</p>}
          {recommendations?.items.length > 0 && <RecommendationList items={recommendations.items} />}
        </div>

        {/* Right Column: Upcoming Deadlines & Quick Tools (4 cols) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          {/* Deadlines Card */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-4 pb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-warning" />
                <h3 className="text-h4 font-semibold text-primary">
                  Upcoming Deadlines
                </h3>
              </div>
              <span className="text-caption text-muted">2026-27 Session</span>
            </div>

            <div className="space-y-4">
              {deadlines.length === 0 && (
                <p className="text-body-sm text-muted">No open deadlines found.</p>
              )}
              {deadlines.map((item, idx) => {
                const daysLeft = item.daysLeft;
                const urgent = daysLeft <= 30;
                return (
                  <div key={item.id} className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: idx < deadlines.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                    <div>
                      <h5 className="text-body-sm font-semibold text-primary">
                        {item.title}
                      </h5>
                      <div className="flex items-center gap-1.5 text-caption text-muted mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(item.deadline)}</span>
                      </div>
                    </div>
                    <span
                      className="text-caption font-semibold"
                      style={{
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: urgent ? 'var(--color-warning-tint)' : 'var(--color-surface-sunken)',
                        color: urgent ? 'var(--color-warning)' : 'var(--color-text-secondary)',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Closing soon'}
                    </span>
                  </div>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="small"
              className="w-full mt-4"
              onClick={() => navigate('/scholarships?sort=deadline-asc')}
            >
              View Deadline Calendar
            </Button>
          </div>

          {/* What-If Simulator Card Callout */}
          <div
            className="card"
            style={{
              backgroundColor: 'var(--color-info-tint)',
              border: '1px solid var(--color-info)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-info" />
              <h4 className="text-body font-semibold text-primary">
                What-If Simulator
              </h4>
            </div>
            <p className="text-body-sm text-secondary mb-4">
              Test how changes in family income, percentages, or degree levels affect your scholarship eligibility in real time.
            </p>
            <Button
              variant="outline"
              size="small"
              className="w-full"
              style={{ backgroundColor: 'var(--color-surface)', borderColor: 'var(--color-info)', color: 'var(--color-info)' }}
              onClick={() => navigate('/simulator')}
            >
              Launch What-If Sandbox
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default DashboardPage;
