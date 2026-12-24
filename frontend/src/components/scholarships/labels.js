export const describeCode = (code) =>
  code == null ? '' : String(code).toLowerCase().replaceAll('_', ' ');

export const CATEGORY_LABELS = {
  GENERAL: 'General',
  OBC: 'OBC',
  SC: 'SC',
  ST: 'ST',
  EWS: 'EWS',
  OTHER: 'Other',
};

export const LEVEL_LABELS = {
  SECONDARY: 'Secondary',
  SENIOR_SECONDARY: 'Senior Secondary',
  DIPLOMA: 'Diploma',
  UNDERGRADUATE: 'UG',
  POSTGRADUATE: 'PG',
  DOCTORAL: 'Doctoral',
  OTHER: 'Other',
};

export const PROVIDER_TYPE_LABELS = {
  GOVERNMENT: 'Government',
  INSTITUTION: 'Institution',
  PRIVATE: 'Private',
  OTHER: 'Other',
};

export const AVAILABILITY_META = {
  OPEN: { label: 'Open', variant: 'success' },
  CLOSED: { label: 'Closed', variant: 'error' },
  UPCOMING: { label: 'Upcoming', variant: 'info' },
  UNKNOWN: { label: 'Availability unknown', variant: 'warning' },
};

export const categoryLabel = (code) => CATEGORY_LABELS[code] ?? describeCode(code);
export const levelLabel = (code) => LEVEL_LABELS[code] ?? describeCode(code);
export const providerTypeLabel = (code) => PROVIDER_TYPE_LABELS[code] ?? describeCode(code);

export function money(value) {
  if (value === null || value === undefined || value === '' || Number.isNaN(Number(value))) return '—';
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatRuleValue(field, value) {
  if (value === null || value === undefined) return '—';
  if (Array.isArray(value)) return value.map((item) => formatRuleValue(field, item)).join(', ');
  if (field === 'category') return categoryLabel(String(value).toUpperCase());
  if (field === 'educationLevel' || field === 'institutionType' || field === 'applicationType' || field === 'gender') {
    return describeCode(String(value).toUpperCase());
  }
  if (field === 'annualFamilyIncome') {
    const amount = Number(value);
    if (!Number.isNaN(amount)) {
      return amount >= 100000 ? `₹${(amount / 100000).toFixed(amount % 100000 === 0 ? 0 : 1)} L` : `₹${amount.toLocaleString('en-IN')}`;
    }
  }
  if (typeof value === 'number') return value.toLocaleString('en-IN');
  return String(value);
}
