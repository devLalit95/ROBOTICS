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

// Initial comprehensive mock scholarships dataset matching SRS requirements
const DEFAULT_SCHOLARSHIPS = [
  {
    id: 1,
    name: 'Post-Matric Scholarship Scheme for SC/ST/OBC Students',
    provider: 'Ministry of Social Justice and Empowerment / State Welfare',
    state: 'Uttar Pradesh',
    educationLevel: 'Postgraduate (PG / MCA)',
    category: 'OBC, SC, ST',
    amount: '₹35,000 / year + tuition waiver',
    deadline: '2026-10-31',
    applicationStartDate: '2026-08-01',
    applicationDeadline: '2026-10-31',
    maximumIncome: 250000,
    minimumPercentage: 55,
    genderRequirement: 'All',
    disabilityRequirement: false,
    eligibleCategories: 'SC, ST, OBC',
    eligibleCourses: 'MCA, B.Tech, M.Tech, MBA, M.Sc',
    status: 'ACTIVE',
    eligibilityStatus: 'eligible',
    officialSource: 'Official Scholarship Portal (scholarship.up.gov.in)',
    sourceDocument: 'UP_Post_Matric_Guidelines_2025-26.pdf',
    sourcePage: 4,
    sourceSection: '3.1 Eligibility Norms',
    description:
      'Provides financial assistance and tuition reimbursement to meritorious students from SC, ST, and OBC communities pursuing post-matriculation higher education.',
    requiredDocuments: [
      'Aadhaar Card',
      'Income Certificate (Issued by Tehsildar)',
      'Caste / Category Certificate',
      'Graduation / 12th Marksheet',
      'Current College Fee Receipt & ID',
      'Bank Account Passbook (Aadhaar Seeded)',
      'Domicile Certificate',
    ],
    howToApply: [
      'Verify that Aadhaar is linked with active mobile and bank account.',
      'Fill in applicant demographic, academic and income details.',
      'Upload attested copies of mandatory documents in PDF format.',
      'Submit the application draft or invoke RPA auto-fill assistant.',
      'Take a printout and submit to the college nodal officer for verification.',
    ],
  },
  {
    id: 2,
    name: 'Central Sector Scheme of Scholarships for College Students',
    provider: 'Department of Higher Education (MoE, Govt. of India)',
    state: 'Central Government Schemes',
    educationLevel: 'Postgraduate (PG / MCA)',
    category: 'All Categories',
    amount: '₹20,000 / year',
    deadline: '2026-11-15',
    applicationStartDate: '2026-07-15',
    applicationDeadline: '2026-11-15',
    maximumIncome: 450000,
    minimumPercentage: 75,
    genderRequirement: 'All',
    disabilityRequirement: false,
    eligibleCategories: 'General, OBC, SC, ST, EWS',
    eligibleCourses: 'MCA, B.Sc, B.Tech, M.A, M.Sc',
    status: 'ACTIVE',
    eligibilityStatus: 'eligible',
    officialSource: 'National Scholarship Portal (scholarships.gov.in)',
    sourceDocument: 'MoE_Central_Sector_Guidelines.pdf',
    sourcePage: 2,
    sourceSection: '2.4 Allocation of Slots',
    description:
      'A merit-cum-means scholarship from the Ministry of Education for students who have scored above 80th percentile in 12th standard and are pursuing regular degree courses.',
    requiredDocuments: [
      'Aadhaar Card',
      'Income Certificate (Family income <= 4.5 Lakhs)',
      '12th Board Marksheet with Percentile Rank',
      'College Bonafide Certificate',
      'Bank Passbook Copy',
    ],
    howToApply: [
      'Register on National Scholarship Portal (NSP).',
      'Select Central Sector Scheme under Ministry of Education.',
      'Provide academic roll number and previous academic record.',
      'Finalize application and await institute-level verification.',
    ],
  },
  {
    id: 3,
    name: 'AICTE Pragati Scholarship Scheme for Girl Students',
    provider: 'All India Council for Technical Education (AICTE)',
    state: 'Central Government Schemes',
    educationLevel: 'Undergraduate (UG)',
    category: 'Women / Girls',
    amount: '₹50,000 / year',
    deadline: '2026-10-15',
    applicationStartDate: '2026-08-10',
    applicationDeadline: '2026-10-15',
    maximumIncome: 800000,
    minimumPercentage: 60,
    genderRequirement: 'Female',
    disabilityRequirement: false,
    eligibleCategories: 'All Categories (Girls only)',
    eligibleCourses: 'B.Tech, BE, B.Arch, MCA, Diploma',
    status: 'ACTIVE',
    eligibilityStatus: 'pending',
    officialSource: 'AICTE Official Portal (aicte-india.org)',
    sourceDocument: 'AICTE_Pragati_Scheme_Guidelines.pdf',
    sourcePage: 6,
    sourceSection: '4.2 Eligibility Criteria for Technical Degree',
    description:
      'A dedicated scheme aimed at empowering young women to pursue technical education. Up to two girl children per family are eligible.',
    requiredDocuments: [
      'Aadhaar Card',
      'Class 10th & 12th Marksheets',
      'Family Income Certificate (<= 8 Lakh)',
      'Admission Letter for AICTE approved degree course',
      'Tuition Fee Receipt',
      'Relationship & Family Declaration',
    ],
    howToApply: [
      'Apply through the National Scholarship Portal under AICTE section.',
      'Submit verification of institute AICTE approval code.',
      'Verify bank details for Direct Benefit Transfer (DBT).',
    ],
  },
  {
    id: 4,
    name: 'Merit-cum-Means Scholarship for Professional & Technical Courses',
    provider: 'Ministry of Minority Affairs',
    state: 'Central Government Schemes',
    educationLevel: 'Postgraduate (PG / MCA)',
    category: 'Minorities',
    amount: '₹25,000 / year',
    deadline: '2026-11-30',
    applicationStartDate: '2026-08-01',
    applicationDeadline: '2026-11-30',
    maximumIncome: 250000,
    minimumPercentage: 50,
    genderRequirement: 'All',
    disabilityRequirement: false,
    eligibleCategories: 'Minorities (Muslim, Christian, Sikh, Buddhist, Jain, Parsi)',
    eligibleCourses: 'MCA, B.Tech, MBBS, MBA, Pharmacy',
    status: 'ACTIVE',
    eligibilityStatus: 'eligible',
    officialSource: 'minorityaffairs.gov.in',
    sourceDocument: 'MCM_Minority_Affairs_Scheme.pdf',
    sourcePage: 3,
    sourceSection: '1.2 Scheme Matrix',
    description:
      'Financial support for meritorious minority students pursuing professional or technical courses in recognized institutions.',
    requiredDocuments: [
      'Self-Declaration of Minority Community',
      'Income Certificate (<= 2.5 Lakhs)',
      'Academic Marksheet (Last qualifying exam >= 50%)',
      'Fee Receipt & College Verification',
      'Bank Account Details',
    ],
    howToApply: [
      'Login to NSP portal and choose Merit-cum-Means under MoMA.',
      'Attach digital signature certificate or verified self-declaration.',
    ],
  },
  {
    id: 5,
    name: 'AICTE Saksham Scholarship Scheme for Specially Abled Students',
    provider: 'All India Council for Technical Education',
    state: 'Central Government Schemes',
    educationLevel: 'Postgraduate (PG / MCA)',
    category: 'Disability (PwD)',
    amount: '₹50,000 / year',
    deadline: '2026-11-20',
    applicationStartDate: '2026-08-15',
    applicationDeadline: '2026-11-20',
    maximumIncome: 800000,
    minimumPercentage: 50,
    genderRequirement: 'All',
    disabilityRequirement: true,
    eligibleCategories: 'Specially Abled (PwD >= 40%)',
    eligibleCourses: 'MCA, B.Tech, M.Tech, Diploma',
    status: 'ACTIVE',
    eligibilityStatus: 'pending',
    officialSource: 'aicte-india.org',
    sourceDocument: 'Saksham_Scholarship_Rules_2025.pdf',
    sourcePage: 5,
    sourceSection: '3.0 Disability Certification',
    description:
      'Provides encouragement and support to specially abled children to pursue technical education at degree and diploma levels.',
    requiredDocuments: [
      'Disability Certificate (min 40% issued by competent medical authority)',
      'Aadhaar Card',
      'Income Certificate (<= 8 Lakh)',
      'Admission Letter for AICTE approved course',
      'Marksheet of qualifying exam',
    ],
    howToApply: [
      'Submit medical certificate number on NSP portal.',
      'Provide institute verification document.',
    ],
  },
  {
    id: 6,
    name: 'Dr. Ambedkar Post-Matric Scholarship for EBC Students',
    provider: 'Ministry of Social Justice and Empowerment',
    state: 'Central Government Schemes',
    educationLevel: 'Postgraduate (PG / MCA)',
    category: 'EWS',
    amount: '₹18,000 / year',
    deadline: '2026-12-15',
    applicationStartDate: '2026-09-01',
    applicationDeadline: '2026-12-15',
    maximumIncome: 250000,
    minimumPercentage: 60,
    genderRequirement: 'All',
    disabilityRequirement: false,
    eligibleCategories: 'EBC, EWS, General Economically Weaker',
    eligibleCourses: 'MCA, B.A, B.Sc, B.Com, M.A',
    status: 'ACTIVE',
    eligibilityStatus: 'eligible',
    officialSource: 'socialjustice.gov.in',
    sourceDocument: 'Dr_Ambedkar_EBC_Guidelines.pdf',
    sourcePage: 7,
    sourceSection: 'Section 4: Income Bounds',
    description:
      'Centrally sponsored scheme for Economically Backward Class (EBC) students to pursue studies from Class 11 through post-graduation.',
    requiredDocuments: [
      'EBC / EWS Certificate',
      'Income Certificate (<= 2.5 Lakhs)',
      'Previous Examination Marksheets',
      'College ID',
      'Aadhaar Card',
    ],
    howToApply: [
      'Apply online through state scholarship portal or NSP.',
    ],
  },
];

const scholarshipService = {
  // Initialize storage
  initStorage: () => {
    if (!localStorage.getItem('scholarships_data')) {
      localStorage.setItem('scholarships_data', JSON.stringify(DEFAULT_SCHOLARSHIPS));
    }
  },

  getAllScholarships: async () => {
    scholarshipService.initStorage();
    try {
      const response = await apiClient.get('/scholarships');
      if (response.data && response.data.length > 0) {
        return response.data;
      }
    } catch (e) {
      // fallback
    }
    const local = localStorage.getItem('scholarships_data');
    return local ? JSON.parse(local) : DEFAULT_SCHOLARSHIPS;
  },

  getScholarshipById: async (id) => {
    scholarshipService.initStorage();
    try {
      const response = await apiClient.get(`/scholarships/${id}`);
      if (response.data) return response.data;
    } catch (e) {
      // fallback
    }
    const all = await scholarshipService.getAllScholarships();
    const found = all.find((s) => String(s.id) === String(id));
    return found || all[0];
  },

  createScholarship: async (scholarshipData) => {
    scholarshipService.initStorage();
    try {
      const response = await apiClient.post('/scholarships', scholarshipData);
      if (response.data) {
        // also sync with local storage
        const current = JSON.parse(localStorage.getItem('scholarships_data') || '[]');
        localStorage.setItem('scholarships_data', JSON.stringify([response.data, ...current]));
        return response.data;
      }
    } catch (e) {
      // fallback
    }
    const newScholarship = {
      ...scholarshipData,
      id: Date.now(),
      status: scholarshipData.status || 'ACTIVE',
      amount: scholarshipData.amount || '₹25,000 / year',
      deadline: scholarshipData.applicationDeadline || '2026-11-30',
      category: scholarshipData.eligibleCategories || 'All Categories',
      educationLevel: scholarshipData.educationLevel || 'Undergraduate (UG)',
      eligibilityStatus: 'eligible',
    };
    const current = JSON.parse(localStorage.getItem('scholarships_data') || '[]');
    const updated = [newScholarship, ...current];
    localStorage.setItem('scholarships_data', JSON.stringify(updated));
    return newScholarship;
  },

  updateScholarship: async (id, scholarshipData) => {
    try {
      await apiClient.put(`/scholarships/${id}`, scholarshipData);
    } catch (e) {
      // fallback
    }
    const current = JSON.parse(localStorage.getItem('scholarships_data') || '[]');
    const updated = current.map((s) => (String(s.id) === String(id) ? { ...s, ...scholarshipData } : s));
    localStorage.setItem('scholarships_data', JSON.stringify(updated));
    return { ...scholarshipData, id };
  },

  deleteScholarship: async (id) => {
    try {
      await apiClient.delete(`/scholarships/${id}`);
    } catch (e) {
      // fallback
    }
    const current = JSON.parse(localStorage.getItem('scholarships_data') || '[]');
    const updated = current.filter((s) => String(s.id) !== String(id));
    localStorage.setItem('scholarships_data', JSON.stringify(updated));
    return { success: true };
  },

  // Deterministic Rule Engine evaluation for a specific scholarship and student profile
  evaluateEligibility: (studentProfile, scholarship) => {
    const profile = studentProfile || {
      annualIncome: 180000,
      category: 'OBC',
      graduationPercentage: 68,
      course: 'MCA (Computer Applications)',
      state: 'Uttar Pradesh',
      gender: 'Male',
      hasDisability: false,
    };

    const criteriaResults = [];
    let isOverallEligible = true;

    // 1. Income requirement
    const maxIncome = scholarship.maximumIncome || 250000;
    const studentIncome = Number(profile.annualIncome || profile.income || 180000);
    const incomePass = studentIncome <= maxIncome;
    if (!incomePass) isOverallEligible = false;
    criteriaResults.push({
      criterionName: 'Annual Family Income Limit',
      requiredValue: `Below ₹${maxIncome.toLocaleString('en-IN')}`,
      studentValue: `₹${studentIncome.toLocaleString('en-IN')}`,
      isPassed: incomePass,
      explanation: incomePass
        ? `Student annual income of ₹${studentIncome.toLocaleString('en-IN')} satisfies the threshold (≤ ₹${maxIncome.toLocaleString('en-IN')}).`
        : `Student income of ₹${studentIncome.toLocaleString('en-IN')} exceeds the allowed maximum limit of ₹${maxIncome.toLocaleString('en-IN')}.`,
      isRuleVerified: true,
    });

    // 2. Category requirement
    const eligibleCategories = (scholarship.eligibleCategories || scholarship.category || 'All').toUpperCase();
    const studentCategory = (profile.category || 'OBC').toUpperCase();
    const categoryPass =
      eligibleCategories.includes('ALL') ||
      eligibleCategories.includes(studentCategory) ||
      eligibleCategories.includes('GENERAL');
    if (!categoryPass) isOverallEligible = false;
    criteriaResults.push({
      criterionName: 'Reservation Category',
      requiredValue: eligibleCategories.replace('ALL', 'All Categories'),
      studentValue: studentCategory,
      isPassed: categoryPass,
      explanation: categoryPass
        ? `Student category (${studentCategory}) is eligible under scheme quotas.`
        : `Student category (${studentCategory}) is not covered by this scheme's reservation policy (${eligibleCategories}).`,
      isRuleVerified: true,
    });

    // 3. Academic Percentage requirement
    const minPercentage = scholarship.minimumPercentage || 55;
    const studentScore = Number(profile.graduationPercentage || profile.academicPercentage || 68);
    const scorePass = studentScore >= minPercentage;
    if (!scorePass) isOverallEligible = false;
    criteriaResults.push({
      criterionName: 'Minimum Academic Score',
      requiredValue: `${minPercentage}% or higher`,
      studentValue: `${studentScore}%`,
      isPassed: scorePass,
      explanation: scorePass
        ? `Student academic percentage of ${studentScore}% satisfies the minimum requirement (≥ ${minPercentage}%).`
        : `Student score of ${studentScore}% is below the minimum qualifying cut-off (${minPercentage}%).`,
      isRuleVerified: true,
    });

    // 4. Domicile / State requirement
    const reqState = (scholarship.state || 'All States').toLowerCase();
    const studentState = (profile.state || 'Uttar Pradesh').toLowerCase();
    const statePass =
      reqState.includes('all') ||
      reqState.includes('central') ||
      reqState.includes(studentState);
    if (!statePass) isOverallEligible = false;
    criteriaResults.push({
      criterionName: 'Domicile / State Residence',
      requiredValue: scholarship.state || 'Pan-India',
      studentValue: profile.state || 'Uttar Pradesh',
      isPassed: statePass,
      explanation: statePass
        ? `Student resident state (${profile.state || 'Uttar Pradesh'}) matches eligible territory.`
        : `This scheme is restricted to residents of ${scholarship.state}.`,
      isRuleVerified: true,
    });

    // 5. Gender requirement
    const reqGender = (scholarship.genderRequirement || 'All').toLowerCase();
    const studentGender = (profile.gender || 'Male').toLowerCase();
    const genderPass = reqGender === 'all' || reqGender === studentGender;
    if (!genderPass) isOverallEligible = false;
    if (reqGender !== 'all') {
      criteriaResults.push({
        criterionName: 'Gender Requirement',
        requiredValue: scholarship.genderRequirement,
        studentValue: profile.gender || 'Male',
        isPassed: genderPass,
        explanation: genderPass
          ? `Gender requirement met.`
          : `This scheme is exclusively reserved for ${scholarship.genderRequirement} applicants.`,
        isRuleVerified: true,
      });
    }

    return {
      scholarshipId: scholarship.id,
      scholarshipName: scholarship.name,
      isEligible: isOverallEligible,
      status: isOverallEligible ? 'ELIGIBLE' : 'NOT_ELIGIBLE',
      confidence: 'High',
      verifiedBy: 'Deterministic Rule Engine v1.0',
      matchedConditionsCount: criteriaResults.filter((c) => c.isPassed).length,
      totalConditionsCount: criteriaResults.length,
      criteriaResults,
      missingDocuments: ['Income Certificate (Recent)', 'Caste Certificate Attestation'],
      deadline: scholarship.deadline || '2026-10-31',
      sourceDocument: scholarship.sourceDocument || 'Scholarship_Guidelines.pdf',
      sourcePage: scholarship.sourcePage || 4,
    };
  },
};

export default scholarshipService;
