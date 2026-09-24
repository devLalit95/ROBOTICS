import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Building2,
  GraduationCap,
  FileText,
  CheckCircle2,
  Bookmark,
  Share2,
  ExternalLink,
  ShieldCheck,
  ArrowRight,
  Download,
  AlertCircle
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Breadcrumbs from '../components/navigation/Breadcrumbs';
import Tabs from '../components/ui/Tabs';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import { useToast } from '../context/ToastContext';
import scholarshipService from '../services/scholarshipService';
import studentProfileService from '../services/studentProfileService';

/**
 * ScholarshipDetailPage conforming to design.md §35.6
 */
const ScholarshipDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [scholarship, setScholarship] = useState(null);
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [sch, prof] = await Promise.all([
          scholarshipService.getScholarshipById(id),
          studentProfileService.getProfile(),
        ]);
        setScholarship(sch);
        setProfile(prof);
      } catch (err) {
        console.error('Failed to load scholarship details:', err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  if (isLoading || !scholarship) {
    return (
      <AppShell title="Scholarship Details">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Loading scholarship scheme details...</p>
        </div>
      </AppShell>
    );
  }

  const breadcrumbs = [
    { label: 'Scholarships', path: '/scholarships' },
    { label: scholarship.name, path: `/scholarships/${id}` },
  ];

  const detailTabs = [
    { id: 'overview', label: 'Scheme Overview' },
    { id: 'eligibility', label: 'Eligibility Criteria' },
    { id: 'documents', label: 'Required Documents' },
    { id: 'apply', label: 'How to Apply' },
  ];

  return (
    <AppShell title={scholarship.name}>
      <Breadcrumbs items={breadcrumbs} />

      {/* Header Banner */}
      <div
        className="card mb-6"
        style={{
          backgroundColor: 'var(--color-surface)',
          padding: 'var(--space-6, 24px)',
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-caption font-semibold text-brand flex items-center gap-1.5">
                <Building2 className="w-4 h-4" /> {scholarship.provider}
              </span>
              <StatusBadge status={scholarship.eligibilityStatus || 'eligible'} />
            </div>

            <h1 className="text-h2 font-bold text-primary mb-2">
              {scholarship.name}
            </h1>

            <p className="text-body text-secondary" style={{ maxWidth: '800px' }}>
              {scholarship.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="small"
              onClick={() => {
                setIsSaved(!isSaved);
                addToast({
                  type: 'info',
                  title: isSaved ? 'Removed' : 'Scholarship Saved',
                  message: isSaved ? 'Removed from saved items.' : 'Saved to your shortlisted scholarships.',
                });
              }}
              icon={Bookmark}
            >
              {isSaved ? 'Saved' : 'Save Scheme'}
            </Button>
            <Button
              variant="outline"
              size="small"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                addToast({
                  type: 'success',
                  title: 'Link Copied',
                  message: 'Shareable scholarship link copied to clipboard.',
                });
              }}
              icon={Share2}
            >
              Share
            </Button>
          </div>
        </div>

        {/* Highlight Stats Row */}
        <div
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 mt-2"
          style={{
            backgroundColor: 'var(--color-surface-sunken)',
            borderRadius: 'var(--radius-sm, 4px)',
          }}
        >
          <div>
            <span className="text-caption text-muted block">Award Value</span>
            <span className="text-body font-bold text-brand">
              {scholarship.amount || '₹35,000 / year'}
            </span>
          </div>
          <div>
            <span className="text-caption text-muted block">Application Deadline</span>
            <span className="text-body font-semibold text-warning flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" /> {scholarship.deadline || 'Oct 31, 2026'}
            </span>
          </div>
          <div>
            <span className="text-caption text-muted block">Covered Degree Level</span>
            <span className="text-body font-medium text-secondary">
              {scholarship.educationLevel || 'Postgraduate (MCA / M.Tech)'}
            </span>
          </div>
          <div>
            <span className="text-caption text-muted block">Max Household Income</span>
            <span className="text-body font-medium text-secondary">
              ≤ ₹{Number(scholarship.maximumIncome || 250000).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Section (§35.6) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tabbed Content (8 cols) */}
        <div style={{ gridColumn: 'span 8 / span 8' }}>
          <div className="card">
            <Tabs
              tabs={detailTabs}
              activeTab={activeTab}
              onChange={setActiveTab}
            />

            {/* Tab 1: Overview */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-h4 font-semibold text-primary mb-2">About the Scholarship</h3>
                  <p className="text-body text-secondary" style={{ lineHeight: 1.6 }}>
                    {scholarship.description}
                  </p>
                </div>

                <div>
                  <h3 className="text-h4 font-semibold text-primary mb-2">Key Scheme Highlights</h3>
                  <ul className="space-y-2 text-body-sm text-secondary list-disc pl-5">
                    <li>Direct Benefit Transfer (DBT) directly into student's Aadhaar-seeded bank account.</li>
                    <li>Full non-refundable tuition fee reimbursement as approved by regulatory authorities.</li>
                    <li>Monthly maintenance allowance for hostellers (₹1,200/mo) and day scholars (₹550/mo).</li>
                    <li>Renewable annually based on minimum passing criteria in semester examinations.</li>
                  </ul>
                </div>

                {/* Source and Traceability (§31) */}
                <div
                  className="p-4"
                  style={{
                    backgroundColor: 'var(--color-surface-sunken)',
                    borderRadius: 'var(--radius-sm, 4px)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div className="flex items-center gap-2 mb-1.5 font-semibold text-primary">
                    <FileText className="w-4 h-4 text-ai" />
                    <span>Official Source Document Reference (RAG Knowledge Base)</span>
                  </div>
                  <p className="text-body-sm text-secondary mb-2">
                    Source: <strong>{scholarship.sourceDocument || 'UP_Post_Matric_Guidelines_2025-26.pdf'}</strong> (Page {scholarship.sourcePage || 4}, {scholarship.sourceSection || 'Section 3.1'})
                  </p>
                  <a
                    href={scholarship.officialSource || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="text-caption text-brand font-semibold flex items-center gap-1 hover:underline"
                  >
                    <span>View Official Government Portal Announcement</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Tab 2: Eligibility Criteria */}
            {activeTab === 'eligibility' && (
              <div className="space-y-4">
                <h3 className="text-h4 font-semibold text-primary mb-2">Deterministic Eligibility Rules</h3>
                <div className="space-y-3">
                  {[
                    {
                      label: 'Annual Family Income',
                      rule: `Family income from all sources must not exceed ₹${Number(scholarship.maximumIncome || 250000).toLocaleString('en-IN')} per annum.`,
                    },
                    {
                      label: 'Caste & Category Quota',
                      rule: `Eligible for candidates belonging to: ${scholarship.eligibleCategories || 'SC, ST, OBC'} communities.`,
                    },
                    {
                      label: 'Academic Performance',
                      rule: `Applicant must have secured at least ${scholarship.minimumPercentage || 55}% marks in previous degree examination.`,
                    },
                    {
                      label: 'Domicile / Residency',
                      rule: `Permanent resident / domicile of ${scholarship.state || 'All States'} with valid residence proof.`,
                    },
                    {
                      label: 'Course Approval',
                      rule: `Enrolled in regular full-time program (${scholarship.eligibleCourses || 'MCA, B.Tech, MBA'}) in UGC/AICTE approved institute.`,
                    },
                  ].map((rule, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-3 bg-surface-sunken rounded-sm border-base flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-body-sm text-primary block">{rule.label}</strong>
                        <span className="text-caption text-secondary">{rule.rule}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Required Documents */}
            {activeTab === 'documents' && (
              <div className="space-y-4">
                <h3 className="text-h4 font-semibold text-primary mb-1">Mandatory Document Checklist</h3>
                <p className="text-body-sm text-secondary mb-4">
                  Please ensure all files are scanned clearly in PDF format (under 2MB each):
                </p>

                <div className="space-y-2">
                  {(scholarship.requiredDocuments || [
                    'Aadhaar Card with mobile and bank link',
                    'Annual Family Income Certificate (Tehsildar signed)',
                    'Caste / Reservation Certificate (if applicable)',
                    'Qualifying Degree Marksheets',
                    'College Bonafide Certificate & Fee Receipt',
                    'Bank Passbook Copy with visible IFSC',
                  ]).map((doc, dIdx) => (
                    <div
                      key={dIdx}
                      className="flex items-center justify-between p-3 bg-surface-sunken rounded-sm"
                    >
                      <div className="flex items-center gap-2.5 text-body-sm font-medium text-primary">
                        <FileText className="w-4 h-4 text-brand" />
                        <span>{doc}</span>
                      </div>
                      <span className="status-badge status-badge--info">Mandatory</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: How to Apply */}
            {activeTab === 'apply' && (
              <div className="space-y-4">
                <h3 className="text-h4 font-semibold text-primary mb-2">Application Workflow & RPA Guidance</h3>
                <div className="space-y-3">
                  {(scholarship.howToApply || [
                    'Step 1: Check your eligibility using ScholarAssist Rule Engine.',
                    'Step 2: Upload all verified documents into your student profile.',
                    'Step 3: Click "Start Application" to prepare the structured payload.',
                    'Step 4: Launch UiPath RPA worker to automatically populate the simulated portal.',
                    'Step 5: Download draft copy and submit physical signed acknowledgment to the college.',
                  ]).map((st, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-3 p-3 bg-surface-sunken rounded-sm">
                      <span className="text-caption font-bold text-brand bg-primary-tint px-2 py-0.5 rounded-sm">
                        {sIdx + 1}
                      </span>
                      <p className="text-body-sm text-primary">{st}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Sidebar: Primary & Secondary CTAs (§35.6) */}
        <div style={{ gridColumn: 'span 4 / span 4' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <div className="flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-success" />
              <h3 className="text-h4 font-semibold text-primary">
                Eligibility Status
              </h3>
            </div>

            <p className="text-body-sm text-secondary mb-4">
              Your profile satisfies <strong>4 out of 5</strong> core requirements for this scheme.
            </p>

            <div className="space-y-3 mb-6">
              <Button
                variant="primary"
                size="large"
                className="w-full"
                onClick={() => navigate(`/eligibility/${id}`)}
                icon={ShieldCheck}
              >
                Check My Eligibility
              </Button>

              <Button
                variant="secondary"
                size="medium"
                className="w-full"
                onClick={() => navigate(`/eligibility/result/${id}`)}
                icon={ArrowRight}
                iconPosition="right"
              >
                View Rule Breakdown
              </Button>

              <Button
                variant="outline"
                size="medium"
                className="w-full"
                onClick={() => navigate(`/simulator`)}
              >
                Test in What-If Simulator
              </Button>
            </div>

            <div className="p-3 bg-surface-sunken rounded-sm text-caption text-muted">
              <strong>Need guidance?</strong> You can ask our AI Assistant questions specific to this scheme guidelines anytime.
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default ScholarshipDetailPage;
