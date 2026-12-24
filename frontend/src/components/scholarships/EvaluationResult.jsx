import { Link } from 'react-router-dom';
import GuidelineCitation from '../catalog/GuidelineCitation';
import { describeCode } from '../scholarships/labels';

const OUTCOME_STYLES = {
  PASS: { color: 'var(--color-success)', label: 'Satisfied' },
  FAIL: { color: 'var(--color-error)', label: 'Not satisfied' },
  UNKNOWN: { color: 'var(--color-warning)', label: 'Needs information' },
  MANUAL: { color: 'var(--color-info)', label: 'Manual check' },
};

function ConditionNode({ result, documents }) {
  const style = OUTCOME_STYLES[result.outcome] ?? {};
  return (
    <li style={{ marginBottom: 'var(--space-2, 8px)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <strong>{result.label || describeCode(result.operator)}</strong>
        <span className="text-body-sm" style={{ color: style.color, fontWeight: 600 }}>
          {style.label ?? describeCode(result.outcome)}
        </span>
      </div>
      {result.explanation && <p className="text-body-sm text-secondary" style={{ margin: '2px 0 0' }}>{result.explanation}</p>}
      {result.actual !== null && result.actual !== undefined && (
        <p className="text-body-sm text-muted" style={{ margin: '2px 0 0' }}>Your value: {String(result.actual)}</p>
      )}
      <GuidelineCitation source={result.source} documents={documents} />
      {result.children?.length > 0 && (
        <ul style={{ marginTop: 6, paddingLeft: 'var(--space-5, 20px)' }}>
          {result.children.map((child) => <ConditionNode key={child.id} result={child} documents={documents} />)}
        </ul>
      )}
    </li>
  );
}

/**
 * Renders an EligibilityEngine.Evaluation result tree with citations.
 */
export default function EvaluationResult({ evaluation, documents = [], profilePath = '/profile' }) {
  if (!evaluation) return null;
  return (
    <div aria-live="polite">
      <p className="text-body-sm text-secondary" style={{ marginTop: 0 }}>{evaluation.disclaimer}</p>
      {evaluation.missingProfileFields?.length > 0 && (
        <p className="text-body-sm" role="status">
          Missing information: {evaluation.missingProfileFields.join(', ')}.{' '}
          <Link to={profilePath}>Complete your profile</Link>
        </p>
      )}
      {evaluation.manualChecks?.length > 0 && (
        <div>
          <h4>Manual verification required</h4>
          <ul className="text-body-sm">{evaluation.manualChecks.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
        </div>
      )}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        <ConditionNode result={evaluation.resultTree} documents={documents} />
      </ul>
    </div>
  );
}
