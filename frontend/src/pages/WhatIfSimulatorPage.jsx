import { useState, useEffect, useMemo, useRef } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  Play,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import StatusBadge from '../components/ui/StatusBadge';
import { useToast } from '../context/ToastContext';
import { useProfile } from '../context/ProfileContext';
import scholarshipService from '../services/scholarshipService';
import { categoryLabel, money } from '../components/scholarships/labels';

/**
 * WhatIfSimulatorPage conforming to design.md §18 and §35.10
 * Left: Profile-mirroring form with --color-info-tint highlight on change
 * Right: Live updated eligibility simulation results with change indicators
 */
const WhatIfSimulatorPage = () => {
  const { addToast } = useToast();
  const { view, hasProfile, loading: profileLoading } = useProfile();

  const [originalProfile, setOriginalProfile] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [simulatedValues, setSimulatedValues] = useState(null);
  const [changedFields, setChangedFields] = useState({});
  const [simulationResults, setSimulationResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const initializedRef = useRef(false);

  // Neutral starting points used only when the student has no saved profile.
  const fallbackBaseline = useMemo(() => ({
    annualIncome: 200000,
    category: 'General',
    graduationPercentage: 60,
    state: '',
    gender: '',
  }), []);

  const baseline = useMemo(() => {
    if (!view) return fallbackBaseline;
    const finite = (value, fallback) =>
      value === null || value === undefined || Number.isNaN(Number(value)) ? fallback : Number(value);
    return {
      annualIncome: finite(view.annualIncome, fallbackBaseline.annualIncome),
      category: view.category ? categoryLabel(view.category) : fallbackBaseline.category,
      graduationPercentage: finite(view.graduationPercentage, fallbackBaseline.graduationPercentage),
      state: view.domicile || view.state || fallbackBaseline.state,
      gender: view.gender || fallbackBaseline.gender,
    };
  }, [view, fallbackBaseline]);

  useEffect(() => {
    scholarshipService.getAllScholarships()
      .then(setScholarships)
      .catch(() => setScholarships([]));
  }, []);

  // Initialize the simulation once the shared profile has loaded.
  useEffect(() => {
    if (initializedRef.current || profileLoading) return;
    initializedRef.current = true;
    setOriginalProfile(baseline);
    setSimulatedValues(baseline);
    setSimulationResults(scholarships.map((sch) => scholarshipService.evaluateEligibility(baseline, sch)));
    setIsLoading(false);
  }, [baseline, profileLoading, scholarships]);

  const handleFieldChange = (field, value) => {
    setSimulatedValues((prev) => ({ ...prev, [field]: value }));

    // Highlight-on-change rule (§18): marks changed fields
    const isDifferent = originalProfile && originalProfile[field] !== value;
    setChangedFields((prev) => ({ ...prev, [field]: isDifferent }));
  };

  const handleRunSimulation = () => {
    const results = scholarships.map((sch) =>
      scholarshipService.evaluateEligibility(simulatedValues, sch)
    );
    setSimulationResults(results);
    addToast({
      type: 'ai',
      title: 'Simulation Re-evaluated',
      message: 'Eligibility rules re-evaluated across all scholarships.',
    });
  };

  const handleResetToProfile = () => {
    if (!originalProfile) return;
    setSimulatedValues(originalProfile);
    setChangedFields({});
    const results = scholarships.map((sch) =>
      scholarshipService.evaluateEligibility(originalProfile, sch)
    );
    setSimulationResults(results);
    addToast({
      type: 'info',
      title: 'Values Reset',
      message: 'Restored your actual profile parameters.',
    });
  };

  const hasAnyChange = Object.values(changedFields).some(Boolean);
  const eligibleCount = simulationResults.filter((r) => r.isEligible).length;

  if (isLoading || !simulatedValues) {
    return (
      <AppShell title="What-If Eligibility Simulator">
        <div className="card text-center p-8">
          <div className="spinner spinner-primary mb-3" />
          <p className="text-body text-secondary">Loading your profile baseline…</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="What-If Eligibility Simulator">
      {/* Banner */}
      <div className="card mb-6" style={{ backgroundColor: 'var(--color-surface)' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <SlidersHorizontal className="w-5 h-5 text-ai" />
              <h2 className="text-h2 font-semibold text-primary">
                What-If Eligibility Simulator
              </h2>
            </div>
            <p className="text-body-sm text-secondary">
              Simulate hypothetical changes in income, marks, or quota categories to see how your scholarship eligibility changes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="small"
              onClick={handleResetToProfile}
              disabled={!hasAnyChange}
              icon={RotateCcw}
            >
              Reset to Actual Profile
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Profile-Mirroring Controls (5 cols) (§18 & §35.10) */}
        <div style={{ gridColumn: 'span 5 / span 5' }}>
          <div className="card sticky" style={{ top: '88px' }}>
            <div className="flex items-center justify-between pb-3 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <h3 className="text-h4 font-semibold text-primary">
                Simulation Variables
              </h3>
              {hasAnyChange && (
                <span className="text-caption font-semibold text-info bg-info-tint px-2 py-0.5 rounded-sm">
                  Modified
                </span>
              )}
            </div>

            <div className="space-y-5">
              {/* 1. Annual Family Income Slider & Input */}
              <div
                style={{
                  padding: 'var(--space-3, 12px)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: changedFields.annualIncome ? 'var(--color-info-tint)' : 'transparent',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-label text-primary font-medium">
                    Annual Family Income
                  </label>
                  <span className="text-body-sm font-bold text-brand">
                    {money(simulatedValues?.annualIncome)}
                  </span>
                </div>
                <input
                  type="range"
                  min="50000"
                  max="1000000"
                  step="25000"
                  value={simulatedValues.annualIncome}
                  onChange={(e) => handleFieldChange('annualIncome', Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-primary)', cursor: 'pointer' }}
                />
                <div className="flex justify-between text-caption text-muted mt-1">
                  <span>₹50K</span>
                  <span>₹2.5L limit</span>
                  <span>₹10L</span>
                </div>
              </div>

              {/* 2. Graduation Percentage Slider */}
              <div
                style={{
                  padding: 'var(--space-3, 12px)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: changedFields.graduationPercentage ? 'var(--color-info-tint)' : 'transparent',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-label text-primary font-medium">
                    Graduation Score (%)
                  </label>
                  <span className="text-body-sm font-bold text-brand">
                    {simulatedValues.graduationPercentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="45"
                  max="95"
                  step="1"
                  value={simulatedValues.graduationPercentage}
                  onChange={(e) => handleFieldChange('graduationPercentage', Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--color-primary)', cursor: 'pointer' }}
                />
                <div className="flex justify-between text-caption text-muted mt-1">
                  <span>45%</span>
                  <span>60% (First Div)</span>
                  <span>95%</span>
                </div>
              </div>

              {/* 3. Category Select */}
              <div
                style={{
                  padding: 'var(--space-3, 12px)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: changedFields.category ? 'var(--color-info-tint)' : 'transparent',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <Select
                  label="Category / Quota"
                  value={simulatedValues.category}
                  onChange={(e) => handleFieldChange('category', e.target.value)}
                  options={['General', 'OBC', 'SC', 'ST', 'EWS', 'Minorities']}
                />
              </div>

              {/* 4. State Select */}
              <div
                style={{
                  padding: 'var(--space-3, 12px)',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: changedFields.state ? 'var(--color-info-tint)' : 'transparent',
                  transition: 'background-color var(--transition-fast)',
                }}
              >
                <Select
                  label="Domicile State"
                  value={simulatedValues.state}
                  onChange={(e) => handleFieldChange('state', e.target.value)}
                  options={['Uttar Pradesh', 'Maharashtra', 'Karnataka', 'Delhi', 'Bihar']}
                />
              </div>

              {/* Run Simulation CTA (§35.10) */}
              <Button
                variant="primary"
                size="large"
                className="w-full mt-4"
                onClick={handleRunSimulation}
                icon={Play}
              >
                Run Simulation Now
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Live Updated Results (7 cols) */}
        <div style={{ gridColumn: 'span 7 / span 7' }}>
          <div className="card">
            <div className="flex items-center justify-between pb-3 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <div>
                <h3 className="text-h4 font-semibold text-primary">
                  Simulated Eligibility Outcomes
                </h3>
                <p className="text-body-sm text-secondary">
                  Based on simulated values: {money(simulatedValues?.annualIncome)}, {simulatedValues?.category}, {simulatedValues?.graduationPercentage}%
                  {!hasProfile && ' (neutral baseline — no saved profile)'}
                </p>
              </div>

              <div className="text-right">
                <span className="text-h3 font-bold text-success block">
                  {eligibleCount} / {scholarships.length}
                </span>
                <span className="text-caption text-muted">Eligible Schemes</span>
              </div>
            </div>

            {/* Schemes List with outcome comparison */}
            <div className="space-y-4">
              {simulationResults.map((res, rIdx) => {
                const isPassed = res.isEligible;
                return (
                  <div
                    key={rIdx}
                    style={{
                      border: '1px solid var(--color-border)',
                      borderLeft: `3px solid var(--color-${isPassed ? 'success' : 'error'})`,
                      borderRadius: 'var(--radius-sm, 4px)',
                      padding: 'var(--space-4, 16px)',
                      backgroundColor: 'var(--color-surface)',
                    }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h4 className="text-body font-semibold text-primary">
                          {res.scholarshipName}
                        </h4>
                        <span className="text-caption text-muted">
                          Matched conditions: {res.matchedConditionsCount} of {res.totalConditionsCount}
                        </span>
                      </div>

                      <StatusBadge
                        status={isPassed ? 'eligible' : 'not_eligible'}
                        label={isPassed ? 'ELIGIBLE' : 'NOT ELIGIBLE'}
                      />
                    </div>

                    {/* Breakdown mini badges */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-caption pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                      {res.criteriaResults.slice(0, 4).map((c, cIdx) => (
                        <div key={cIdx} className="flex items-center gap-1">
                          <span style={{ color: c.isPassed ? 'var(--color-success)' : 'var(--color-error)' }}>
                            {c.isPassed ? '✓' : '✗'}
                          </span>
                          <span className="text-secondary truncate" title={c.criterionName}>
                            {c.criterionName.split(' ')[0]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default WhatIfSimulatorPage;
