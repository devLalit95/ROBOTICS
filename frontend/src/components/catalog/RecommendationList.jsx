import { Link } from 'react-router-dom';

const labels = {
  POTENTIALLY_ELIGIBLE: 'Potentially eligible',
  MORE_INFORMATION_REQUIRED: 'More information required',
  MANUAL_VERIFICATION_REQUIRED: 'Manual verification required',
};

function fieldLabel(field) {
  return field.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
}

export default function RecommendationList({ items }) {
  return (
    <ul className="space-y-4">
      {items.map(({ scholarship, eligibilityStatus, explanation, missingProfileFields }) => (
        <li key={scholarship.id} className="card space-y-2">
          <h3>
            <Link to={`/scholarships?id=${scholarship.id}`}>{scholarship.title}</Link>
          </h3>
          <p>{scholarship.provider} · {scholarship.academicYear}</p>
          {scholarship.provenance === 'DEMO' && <p><strong>Demo policy</strong></p>}
          <p><strong>{labels[eligibilityStatus]}</strong> · {explanation}</p>
          {missingProfileFields.length > 0 && (
            <p>Missing: {missingProfileFields.map(fieldLabel).join(', ')}. <Link to="/profile">Open profile</Link></p>
          )}
          <p>
            Application window: {scholarship.availability.toLowerCase()}
            {scholarship.deadline && ` · Deadline ${scholarship.deadline}`}
          </p>
        </li>
      ))}
    </ul>
  );
}
