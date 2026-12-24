import authService, { API_BASE_URL } from './authService';

async function profileRequest(path, { method = 'GET', body } = {}) {
  const token = authService.getToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (response.status === 404) return null;
  if (response.status === 401) throw new Error('Sign in to view your profile.');
  if (response.status === 403) throw new Error('A student account is required for this action.');
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || 'The profile request failed. Try again.');
  }
  return response.json();
}

export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

export const CATEGORY_OPTIONS = [
  { value: 'GENERAL', label: 'General' },
  { value: 'OBC', label: 'OBC' },
  { value: 'SC', label: 'SC' },
  { value: 'ST', label: 'ST' },
  { value: 'EWS', label: 'EWS' },
  { value: 'OTHER', label: 'Other' },
];

export const EDUCATION_LEVEL_OPTIONS = [
  { value: 'SECONDARY', label: 'Secondary (Class 10)' },
  { value: 'SENIOR_SECONDARY', label: 'Senior Secondary (Class 12)' },
  { value: 'DIPLOMA', label: 'Diploma' },
  { value: 'UNDERGRADUATE', label: 'Undergraduate (UG)' },
  { value: 'POSTGRADUATE', label: 'Postgraduate (PG)' },
  { value: 'DOCTORAL', label: 'Doctoral' },
  { value: 'OTHER', label: 'Other' },
];

const titleCase = (value) =>
  value == null ? '' : String(value).charAt(0) + String(value).slice(1).toLowerCase();

/** Maps the backend StudentProfileDTO to the flat view model used across pages. */
export function toViewModel(dto, user) {
  if (!dto && !user) return null;
  const education = dto?.education ?? {};
  const financial = dto?.financialInfo ?? {};
  return {
    id: dto?.id ?? null,
    fullName: dto?.userName ?? user?.name ?? '',
    userEmail: dto?.userEmail ?? user?.email ?? '',
    dob: dto?.dateOfBirth ?? '',
    gender: titleCase(dto?.gender) || '',
    genderCode: dto?.gender ?? '',
    category: dto?.category ?? '',
    state: dto?.state ?? '',
    domicile: dto?.domicile ?? '',
    hasDisability: Boolean(dto?.disabilityStatus),
    annualIncome: dto?.annualFamilyIncome ?? financial.annualIncome ?? null,
    incomeSource: financial.incomeSource ?? '',
    fatherName: dto?.fatherName ?? '',
    motherName: dto?.motherName ?? '',
    parentMobile: dto?.parentMobile ?? '',
    address: dto?.address ?? '',
    city: dto?.city ?? '',
    pincode: dto?.pincode ?? '',
    educationLevel: education.educationLevel ?? '',
    course: education.course ?? '',
    institution: education.university ?? '',
    academicYear: education.year ?? '',
    tenthPercentage: education.percentage10th ?? null,
    twelfthPercentage: education.percentage12th ?? null,
    graduationPercentage: education.percentageGraduation ?? null,
    currentCgpa: education.currentCGPA ?? null,
    bankName: financial.bankName ?? '',
    accountNumber: financial.accountNumber ?? '',
    ifscCode: financial.ifscCode ?? '',
    accountHolderName: financial.accountHolderName ?? '',
    updatedAt: dto?.updatedAt ?? null,
  };
}

/** Converts an editable flat form payload back into a StudentProfileDTO body. */
export function toDTO(form, existing = null) {
  const education = { ...(existing?.education ?? {}) };
  const financial = { ...(existing?.financialInfo ?? {}) };
  return {
    dateOfBirth: form.dob || form.dateOfBirth || null,
    gender: form.genderCode || (form.gender ? form.gender.toUpperCase() : null),
    category: form.category || null,
    state: form.state || null,
    domicile: form.domicile || form.state || null,
    disabilityStatus: Boolean(form.hasDisability),
    annualFamilyIncome: form.annualIncome ?? form.annualFamilyIncome ?? null,
    fatherName: form.fatherName || null,
    motherName: form.motherName || null,
    parentMobile: form.parentMobile || null,
    address: form.address || null,
    city: form.city || null,
    pincode: form.pincode || null,
    education: {
      ...education,
      educationLevel: form.educationLevel ?? education.educationLevel ?? null,
      course: form.course ?? education.course ?? null,
      university: form.institution ?? education.university ?? null,
      year: form.academicYear ?? education.year ?? null,
      percentage10th: form.tenthPercentage ?? education.percentage10th ?? null,
      percentage12th: form.twelfthPercentage ?? education.percentage12th ?? null,
      percentageGraduation: form.graduationPercentage ?? education.percentageGraduation ?? null,
      currentCGPA: form.currentCgpa ?? education.currentCGPA ?? null,
    },
    financialInfo: {
      ...financial,
      annualIncome: form.annualIncome ?? financial.annualIncome ?? null,
      incomeSource: form.incomeSource ?? financial.incomeSource ?? null,
      bankName: form.bankName ?? financial.bankName ?? null,
      accountNumber: form.accountNumber ?? financial.accountNumber ?? null,
      ifscCode: form.ifscCode ?? financial.ifscCode ?? null,
      accountHolderName: form.accountHolderName ?? financial.accountHolderName ?? null,
    },
  };
}

export default {
  getMyProfile: () => profileRequest('/students/me'),
  createMyProfile: (dto) => profileRequest('/students/me', { method: 'POST', body: dto }),
  updateMyProfile: (dto) => profileRequest('/students/me', { method: 'PUT', body: dto }),
  getCompletion: () => profileRequest('/students/me/completion'),
  toViewModel,
  toDTO,
};
