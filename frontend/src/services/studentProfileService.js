import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const DEFAULT_PROFILE = {
  // Personal & Demographic
  fullName: 'Aditya Sharma',
  dob: '2002-04-18',
  gender: 'Male',
  category: 'OBC',
  subCaste: 'Kurmi',
  state: 'Uttar Pradesh',
  domicile: 'Uttar Pradesh',
  hasDisability: false,
  disabilityPercentage: 0,
  aadhaarNumber: 'XXXX-XXXX-4892',

  // Academic
  educationLevel: 'Postgraduate (PG / MCA)',
  course: 'Master of Computer Applications (MCA)',
  institution: 'State Technical University, Lucknow',
  rollNumber: 'MCA-2024-042',
  currentYear: 'Year 2, Semester 3',
  tenthPercentage: 86.4,
  twelfthPercentage: 81.2,
  graduationPercentage: 74.8,
  currentCgpa: 8.4,

  // Financial
  annualIncome: 180000,
  fatherOccupation: 'Small Business / Agriculture',
  motherOccupation: 'Homemaker',
  incomeCertificateNumber: 'UP-INC-2025-984321',
  incomeCertificateIssueDate: '2025-05-10',
  bankName: 'State Bank of India',
  accountNumber: 'XXXXXX5432',
  ifscCode: 'SBIN0001234',

  // Documents summary
  uploadedDocumentCount: 5,
  requiredDocumentCount: 6,
  completionPercentage: 85,
};

const studentProfileService = {
  getProfile: async () => {
    try {
      const response = await apiClient.get('/students/me');
      if (response.data) return response.data;
    } catch (e) {
      // fallback
    }
    const saved = localStorage.getItem('student_profile_data');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  },

  updateProfile: async (profileData) => {
    try {
      await apiClient.put('/students/me', profileData);
    } catch (e) {
      // fallback
    }
    const current = await studentProfileService.getProfile();
    const updated = { ...current, ...profileData };
    // recalculate completion percentage
    updated.completionPercentage = studentProfileService.calculateCompletion(updated);
    localStorage.setItem('student_profile_data', JSON.stringify(updated));
    return updated;
  },

  calculateCompletion: (profile) => {
    let score = 0;
    const weights = [
      { key: 'fullName', points: 10 },
      { key: 'dob', points: 5 },
      { key: 'gender', points: 5 },
      { key: 'category', points: 10 },
      { key: 'state', points: 10 },
      { key: 'course', points: 10 },
      { key: 'institution', points: 10 },
      { key: 'graduationPercentage', points: 10 },
      { key: 'annualIncome', points: 15 },
      { key: 'incomeCertificateNumber', points: 10 },
      { key: 'accountNumber', points: 5 },
    ];

    weights.forEach((w) => {
      if (profile[w.key] !== undefined && profile[w.key] !== null && String(profile[w.key]).trim() !== '') {
        score += w.points;
      }
    });

    return Math.min(100, score);
  },
};

export default studentProfileService;
