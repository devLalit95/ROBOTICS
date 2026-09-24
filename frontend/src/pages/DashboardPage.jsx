import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Bookmark,
  FileText,
  Sparkles,
  ArrowRight,
  Shield,
  AlertCircle,
  Calendar,
  Building2,
  ChevronRight
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { StatCard } from '../components/ui/Card';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import ScholarshipCard from '../components/scholarship/ScholarshipCard';
import { useAuth } from '../context/AuthContext';
import scholarshipService from '../services/scholarshipService';
import studentProfileService from '../services/studentProfileService';
import applicationService from '../services/applicationService';

/**
 * Student Dashboard conforming to design.md §35.3
 */
const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, role, switchRole } = useAuth();

  const [profile, setProfile] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [savedIds, setSavedIds] = useState([1]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      setIsLoading(true);
      try {
        const [profileData, scholarshipsData, applicationsData] = await Promise.all([
          studentProfileService.getProfile(),
          scholarshipService.getAllScholarships(),
          applicationService.getApplications(),
        ]);
        setProfile(profileData);
        setScholarships(scholarshipsData);
        setApplications(applicationsData);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleToggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const eligibleMatches = scholarships.filter((s) => s.eligibilityStatus === 'eligible');
  const completionPercentage = profile?.completionPercentage || 85;

  return (
    <AppShell title="Student Dashboard">
      {/* 1. Profile Completion Banner (§35.3 & SRS §25) */}
      {completionPercentage < 100 && (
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
                {completionPercentage}%
              </div>
              <div>
                <h4 className="text-body font-semibold text-primary">
                  Complete your profile to unlock all eligible scholarships
                </h4>
                <p className="text-body-sm text-secondary">
                  Your academic marks and income certifications are currently {completionPercentage}% complete.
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
          label="Eligible Matches"
          value={eligibleMatches.length}
          subtext="Verified by Rule Engine"
          icon={CheckCircle2}
          onClick={() => navigate('/scholarships?status=eligible')}
        />
        <StatCard
          label="Upcoming Deadlines"
          value="4 Schemes"
          subtext="Closing in next 45 days"
          icon={Clock}
          onClick={() => navigate('/scholarships?sort=deadline')}
        />
        <StatCard
          label="Saved Scholarships"
          value={savedIds.length}
          subtext="Shortlisted by you"
          icon={Bookmark}
          onClick={() => navigate('/scholarships')}
        />
        <StatCard
          label="Applications in Progress"
          value={applications.length}
          subtext="1 Under Review · 1 Draft"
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
                Matched against your MCA program, OBC status, and ₹1.8L income
              </p>
            </div>

            <Button
              variant="outline"
              size="small"
              onClick={() => navigate('/scholarships')}
            >
              View All ({scholarships.length})
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {scholarships.slice(0, 4).map((s) => (
              <ScholarshipCard
                key={s.id}
                scholarship={s}
                isSaved={savedIds.includes(s.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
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
              {[
                { name: 'AICTE Pragati for Girls', date: 'Oct 15, 2026', days: '21 days left', urgent: true },
                { name: 'UP Post-Matric SC/ST/OBC', date: 'Oct 31, 2026', days: '37 days left', urgent: false },
                { name: 'Central Sector Scheme', date: 'Nov 15, 2026', days: '52 days left', urgent: false },
                { name: 'Merit-cum-Means Scheme', date: 'Nov 30, 2026', days: '67 days left', urgent: false },
              ].map((dl, idx) => (
                <div key={idx} className="flex items-start justify-between gap-3 pb-3" style={{ borderBottom: idx < 3 ? '1px solid var(--color-border)' : 'none' }}>
                  <div>
                    <h5 className="text-body-sm font-semibold text-primary">
                      {dl.name}
                    </h5>
                    <div className="flex items-center gap-1.5 text-caption text-muted mt-0.5">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{dl.date}</span>
                    </div>
                  </div>
                  <span
                    className="text-caption font-semibold"
                    style={{
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: dl.urgent ? 'var(--color-warning-tint)' : 'var(--color-surface-sunken)',
                      color: dl.urgent ? 'var(--color-warning)' : 'var(--color-text-secondary)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {dl.days}
                  </span>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              size="small"
              className="w-full mt-4"
              onClick={() => navigate('/scholarships?sort=deadline')}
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
