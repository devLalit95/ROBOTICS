/**
 * applicationService.js — Manages student scholarship applications and drafts
 * Conforms to SRS §26, §27 and design.md §35.12, §35.13
 */

const DEFAULT_APPLICATIONS = [
  {
    id: 101,
    scholarshipId: 1,
    scholarshipName: 'Post-Matric Scholarship Scheme for SC/ST/OBC Students',
    provider: 'Department of Social Welfare, Uttar Pradesh',
    amount: '₹35,000 / year + fee reimbursement',
    status: 'IN_REVIEW',
    submittedAt: '2026-09-12 14:30',
    lastUpdated: '2026-09-20 11:15',
    deadline: '2026-10-31',
    rpaStatus: 'COMPLETED',
    rpaMessage: 'Application draft filled and uploaded via UiPath worker to simulated portal.',
    documentsAttached: 6,
    documentsRequired: 6,
    timeline: [
      {
        title: 'Eligibility Verified by Rule Engine',
        timestamp: 'Sep 10, 2026 · 10:15 AM',
        status: 'completed',
        description: 'All 5 deterministic conditions passed: Income ≤ ₹2.5L, Category: OBC, Score: 74.8%.',
        actor: 'Rule Engine v1.0',
      },
      {
        title: 'Application Packet Prepared',
        timestamp: 'Sep 11, 2026 · 04:20 PM',
        status: 'completed',
        description: 'Academic records, financial declarations, and Aadhaar-seeded details aggregated.',
        actor: 'ScholarAssist System',
      },
      {
        title: 'RPA Form Filling on Portal',
        timestamp: 'Sep 12, 2026 · 02:30 PM',
        status: 'completed',
        description: 'UiPath automation bot completed 28 form fields and attached 6 PDFs without errors.',
        actor: 'UiPath RPA Robot #04',
      },
      {
        title: 'Institutional Nodal Verification',
        timestamp: 'Sep 20, 2026 · 11:15 AM',
        status: 'current',
        description: 'State Technical University scholarship officer is reviewing bonafide and fee receipts.',
        actor: 'College Nodal Officer',
      },
      {
        title: 'District Welfare Officer Sanction',
        timestamp: 'Pending verification',
        status: 'upcoming',
        description: 'Final grant sanction and DBT bank transfer order by District Social Welfare Office.',
        actor: 'District Welfare Office',
      },
    ],
    applicantDetails: {
      fullName: 'Aditya Sharma',
      course: 'MCA (Year 2)',
      income: '₹1,80,000 / year',
      category: 'OBC',
      bankAccount: 'SBI ••••5432 (Aadhaar Seeded)',
      collegeId: 'STU-LKO-2024-042',
    },
    checklist: [
      { name: 'Aadhaar Verification', status: 'verified' },
      { name: 'Income Certificate (Tehsildar)', status: 'verified' },
      { name: 'Caste Certificate (OBC)', status: 'verified' },
      { name: 'Graduation Marksheet (74.8%)', status: 'verified' },
      { name: 'Current Fee Receipt', status: 'verified' },
      { name: 'Bank Passbook / Direct Benefit Transfer', status: 'verified' },
    ],
  },
  {
    id: 102,
    scholarshipId: 2,
    scholarshipName: 'Central Sector Scheme of Scholarships for College Students',
    provider: 'Department of Higher Education (MoE)',
    amount: '₹20,000 / year',
    status: 'DRAFT',
    submittedAt: null,
    lastUpdated: '2026-09-22 09:45',
    deadline: '2026-11-15',
    rpaStatus: 'PENDING',
    rpaMessage: 'Ready for automated submission once applicant confirms draft.',
    documentsAttached: 4,
    documentsRequired: 5,
    timeline: [
      {
        title: 'Eligibility Confirmed',
        timestamp: 'Sep 22, 2026 · 09:30 AM',
        status: 'completed',
        description: 'Candidate verified in top 20th percentile bracket.',
        actor: 'Eligibility Engine',
      },
      {
        title: 'Draft Preparation in Progress',
        timestamp: 'Sep 22, 2026 · 09:45 AM',
        status: 'current',
        description: 'Awaiting student confirmation of 12th board roll number and domicile certificate.',
        actor: 'Student',
      },
      {
        title: 'UiPath Bot Portal Submission',
        timestamp: 'Scheduled upon submit',
        status: 'upcoming',
        description: 'Bot will log into simulated NSP portal and auto-fill student details.',
        actor: 'UiPath RPA Bot',
      },
    ],
    applicantDetails: {
      fullName: 'Aditya Sharma',
      course: 'MCA',
      income: '₹1,80,000 / year',
      category: 'OBC',
      bankAccount: 'SBI ••••5432',
      collegeId: 'STU-LKO-2024-042',
    },
    checklist: [
      { name: 'Aadhaar Verification', status: 'verified' },
      { name: '12th Percentile Certificate', status: 'verified' },
      { name: 'Income Certificate', status: 'verified' },
      { name: 'College Bonafide', status: 'verified' },
      { name: 'Domicile Certificate', status: 'pending' },
    ],
  },
];

const applicationService = {
  getApplications: async () => {
    const saved = localStorage.getItem('applications_data');
    if (!saved) {
      localStorage.setItem('applications_data', JSON.stringify(DEFAULT_APPLICATIONS));
      return DEFAULT_APPLICATIONS;
    }
    return JSON.parse(saved);
  },

  getApplicationById: async (id) => {
    const all = await applicationService.getApplications();
    return all.find((a) => String(a.id) === String(id)) || all[0];
  },

  createApplication: async (scholarship, studentProfile) => {
    const all = await applicationService.getApplications();
    const newApp = {
      id: Date.now(),
      scholarshipId: scholarship.id,
      scholarshipName: scholarship.name,
      provider: scholarship.provider,
      amount: scholarship.amount || '₹25,000 / year',
      status: 'PREPARED',
      submittedAt: new Date().toLocaleString(),
      lastUpdated: 'Just now',
      deadline: scholarship.deadline || '2026-10-31',
      rpaStatus: 'READY_TO_RUN',
      rpaMessage: 'Application packet assembled. UiPath robot ready for execution.',
      documentsAttached: 5,
      documentsRequired: 5,
      timeline: [
        {
          title: 'Eligibility Verified by Rule Engine',
          timestamp: 'Just now',
          status: 'completed',
          description: 'Deterministic rule evaluation completed successfully.',
          actor: 'Rule Engine',
        },
        {
          title: 'Application Packet Generated',
          timestamp: 'Just now',
          status: 'completed',
          description: 'Excel/JSON payload compiled for RPA ingestion.',
          actor: 'ScholarAssist System',
        },
        {
          title: 'UiPath Automation Form Filling',
          timestamp: 'Ready to trigger',
          status: 'current',
          description: 'Awaiting automated entry into simulated scholarship portal.',
          actor: 'UiPath RPA Bot',
        },
        {
          title: 'Official Submission & Confirmation',
          timestamp: 'Scheduled',
          status: 'upcoming',
          description: 'Receipt generation and acknowledgment number dispatch.',
          actor: 'Portal Gateway',
        },
      ],
      applicantDetails: {
        fullName: studentProfile?.fullName || 'Aditya Sharma',
        course: studentProfile?.course || 'MCA',
        income: `₹${(studentProfile?.annualIncome || 180000).toLocaleString('en-IN')}`,
        category: studentProfile?.category || 'OBC',
        bankAccount: studentProfile?.accountNumber || 'SBI ••••5432',
        collegeId: studentProfile?.rollNumber || 'STU-LKO-2024-042',
      },
      checklist: (scholarship.requiredDocuments || [
        'Aadhaar Card',
        'Income Certificate',
        'Caste Certificate',
        'College ID',
      ]).map((doc) => ({
        name: doc,
        status: 'verified',
      })),
    };

    const updated = [newApp, ...all];
    localStorage.setItem('applications_data', JSON.stringify(updated));
    return newApp;
  },

  updateApplicationStatus: async (id, status, rpaStatus) => {
    const all = await applicationService.getApplications();
    const updated = all.map((app) => {
      if (String(app.id) === String(id)) {
        return {
          ...app,
          status: status || app.status,
          rpaStatus: rpaStatus || app.rpaStatus,
          lastUpdated: 'Just now',
        };
      }
      return app;
    });
    localStorage.setItem('applications_data', JSON.stringify(updated));
    return updated.find((a) => String(a.id) === String(id));
  },
};

export default applicationService;
