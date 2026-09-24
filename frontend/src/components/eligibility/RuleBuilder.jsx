import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Shield, Info } from 'lucide-react';
import Button from '../ui/Button';

/**
 * RuleBuilder component conforming to design.md §35.18
 * Supports condition rows, AND/OR logic, and plain-language preview generation
 */
const RuleBuilder = ({ initialRules, onSave, onTest }) => {
  const [logicOperator, setLogicOperator] = useState('AND');
  const [conditions, setConditions] = useState(
    initialRules?.conditions || [
      { id: 1, field: 'annualIncome', operator: '<=', value: '250000', label: 'Annual Family Income' },
      { id: 2, field: 'category', operator: 'IN', value: 'SC, ST, OBC', label: 'Reservation Category' },
      { id: 3, field: 'academicPercentage', operator: '>=', value: '60', label: 'Academic Percentage' },
      { id: 4, field: 'state', operator: '==', value: 'Uttar Pradesh', label: 'Domicile State' },
    ]
  );
  const [ruleName, setRuleName] = useState(initialRules?.name || 'Post-Matric Standard Eligibility Rule');
  const [previewSentence, setPreviewSentence] = useState('');

  const fields = [
    { value: 'annualIncome', label: 'Annual Family Income (₹)', defaultOp: '<=' },
    { value: 'category', label: 'Category / Reservation', defaultOp: 'IN' },
    { value: 'academicPercentage', label: 'Academic Percentage (%)', defaultOp: '>=' },
    { value: 'state', label: 'Domicile State', defaultOp: '==' },
    { value: 'courseLevel', label: 'Education Level / Course', defaultOp: '==' },
    { value: 'gender', label: 'Gender Requirement', defaultOp: '==' },
    { value: 'disabilityStatus', label: 'Disability / PwD Status', defaultOp: '==' },
  ];

  const operators = [
    { value: '<=', label: 'less than or equal to (<=)' },
    { value: '>=', label: 'greater than or equal to (>=)' },
    { value: '==', label: 'equals (==)' },
    { value: '!=', label: 'not equals (!=)' },
    { value: 'IN', label: 'is one of (IN)' },
    { value: 'NOT_IN', label: 'is not one of (NOT IN)' },
  ];

  // Generate plain-language sentence preview
  useEffect(() => {
    if (!conditions.length) {
      setPreviewSentence('No conditions specified.');
      return;
    }

    const parts = conditions.map((c) => {
      const fieldObj = fields.find((f) => f.value === c.field);
      const fieldName = fieldObj ? fieldObj.label.split('(')[0].trim() : c.field;
      let opText = c.operator;
      if (c.operator === '<=') opText = 'is at most';
      if (c.operator === '>=') opText = 'is at least';
      if (c.operator === '==') opText = 'is';
      if (c.operator === '!=') opText = 'is not';
      if (c.operator === 'IN') opText = 'belongs to';
      if (c.operator === 'NOT_IN') opText = 'is not in';

      let valText = c.value;
      if (c.field === 'annualIncome') {
        valText = `₹${Number(c.value).toLocaleString('en-IN')}`;
      } else if (c.field === 'academicPercentage') {
        valText = `${c.value}%`;
      }

      return `${fieldName} ${opText} ${valText}`;
    });

    setPreviewSentence(
      `Student is potentially eligible if ${parts.join(` ${logicOperator} `)}.`
    );
  }, [conditions, logicOperator]);

  const handleAddCondition = () => {
    setConditions([
      ...conditions,
      {
        id: Date.now(),
        field: 'academicPercentage',
        operator: '>=',
        value: '70',
      },
    ]);
  };

  const handleRemoveCondition = (id) => {
    if (conditions.length <= 1) return;
    setConditions(conditions.filter((c) => c.id !== id));
  };

  const handleConditionChange = (id, key, val) => {
    setConditions(
      conditions.map((c) => (c.id === id ? { ...c, [key]: val } : c))
    );
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between pb-4 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
        <div>
          <h3 className="text-h3 font-semibold text-primary">Eligibility Rule Builder</h3>
          <p className="text-body-sm text-secondary">
            Configure deterministic criteria for automated eligibility verification
          </p>
        </div>

        {/* Logic Block Switcher (AND / OR) */}
        <div className="flex items-center gap-2">
          <span className="text-caption font-medium text-muted">Combine with:</span>
          <div className="inline-flex rounded-sm" style={{ border: '1px solid var(--color-border)' }}>
            <button
              type="button"
              className={`px-3 py-1 text-button ${logicOperator === 'AND' ? 'bg-primary text-white' : 'bg-surface text-secondary'}`}
              onClick={() => setLogicOperator('AND')}
              style={{ borderRadius: 'var(--radius-sm) 0 0 var(--radius-sm)' }}
            >
              AND (All must pass)
            </button>
            <button
              type="button"
              className={`px-3 py-1 text-button ${logicOperator === 'OR' ? 'bg-primary text-white' : 'bg-surface text-secondary'}`}
              onClick={() => setLogicOperator('OR')}
              style={{ borderRadius: '0 var(--radius-sm) var(--radius-sm) 0' }}
            >
              OR (Any can pass)
            </button>
          </div>
        </div>
      </div>

      {/* Rule Name Field */}
      <div className="mb-4">
        <label className="form-label">Rule Name</label>
        <input
          type="text"
          className="input"
          value={ruleName}
          onChange={(e) => setRuleName(e.target.value)}
          placeholder="e.g. Post-Matric Merit Scheme Rule"
        />
      </div>

      {/* Condition Rows */}
      <div className="space-y-3 mb-4">
        {conditions.map((cond, idx) => (
          <div
            key={cond.id}
            className="flex flex-wrap items-center gap-3 p-3 bg-surface-sunken"
            style={{ borderRadius: 'var(--radius-sm, 4px)', border: '1px solid var(--color-border)' }}
          >
            <span className="text-caption font-semibold text-muted" style={{ minWidth: '24px' }}>
              #{idx + 1}
            </span>

            {/* Field */}
            <div style={{ flex: '1 1 200px' }}>
              <select
                className="select"
                value={cond.field}
                onChange={(e) => handleConditionChange(cond.id, 'field', e.target.value)}
              >
                {fields.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Operator */}
            <div style={{ flex: '0 1 180px' }}>
              <select
                className="select"
                value={cond.operator}
                onChange={(e) => handleConditionChange(cond.id, 'operator', e.target.value)}
              >
                {operators.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Value */}
            <div style={{ flex: '1 1 160px' }}>
              <input
                type="text"
                className="input"
                value={cond.value}
                onChange={(e) => handleConditionChange(cond.id, 'value', e.target.value)}
                placeholder="Required threshold / value"
              />
            </div>

            {/* Remove */}
            <button
              type="button"
              onClick={() => handleRemoveCondition(cond.id)}
              className="btn-icon btn-icon-sm"
              disabled={conditions.length <= 1}
              aria-label="Remove condition"
              title="Remove condition"
            >
              <Trash2 className="w-4 h-4 text-error" />
            </button>
          </div>
        ))}
      </div>

      <div className="mb-6">
        <Button
          variant="outline"
          size="small"
          onClick={handleAddCondition}
          icon={Plus}
        >
          Add Condition Row
        </Button>
      </div>

      {/* Plain Language Preview (§35.18) */}
      <div
        style={{
          backgroundColor: 'var(--color-primary-tint)',
          borderLeft: '3px solid var(--color-primary)',
          borderRadius: 'var(--radius-sm, 4px)',
          padding: 'var(--space-3, 12px) var(--space-4, 16px)',
          marginBottom: 'var(--space-6, 24px)',
        }}
      >
        <div className="flex items-center gap-1.5 text-caption font-semibold text-brand mb-1">
          <Info className="w-4 h-4 flex-shrink-0" />
          <span>Rule Explanation Preview</span>
        </div>
        <p className="text-body-sm text-primary font-medium" style={{ lineHeight: 1.5 }}>
          {previewSentence}
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        {onTest && (
          <Button
            variant="secondary"
            size="medium"
            onClick={() => onTest({ name: ruleName, logicOperator, conditions, previewSentence })}
          >
            Test on Sample Student
          </Button>
        )}
        <Button
          variant="primary"
          size="medium"
          onClick={() => onSave && onSave({ name: ruleName, logicOperator, conditions, previewSentence })}
        >
          Save Eligibility Rule
        </Button>
      </div>
    </div>
  );
};

export default RuleBuilder;
