/**
 * aiService.js — RAG pipeline & LLM interaction simulator
 * Conforms to SRS §17, §18, §22 and design.md §18
 */

const KNOWLEDGE_BASE = [
  {
    topic: 'mca',
    keywords: ['mca', 'computer', 'postgraduate', 'pg', 'technical'],
    answer:
      'Based on official guidelines retrieved from the scholarship repository, as an **MCA (Master of Computer Applications)** student, you have access to three primary scholarship schemes:\n\n1. **Post-Matric Scholarship Scheme for SC/ST/OBC Students (UP / State Schemes)** — Covers full tuition reimbursement + up to ₹35,000 maintenance allowance for families with income under ₹2.5 Lakhs.\n2. **Central Sector Scheme of Scholarships for College Students (MoE)** — Provides ₹20,000/year at postgraduate level for students who achieved ≥ 80th percentile in qualifying exams and income under ₹4.5 Lakhs.\n3. **Merit-cum-Means Scholarship for Professional & Technical Courses (MoMA)** — Awards ₹25,000/year for eligible technical degree courses.',
    sources: [
      {
        title: 'UP Post Matric Scholarship Guidelines 2025-26',
        documentName: 'UP_Post_Matric_Guidelines_2025-26.pdf',
        page: 4,
        section: '3.1 Technical & Professional PG Courses',
        snippet: 'MCA students enrolled in AICTE/UGC recognized state and central universities are classified under Group-1 professional fee structures.',
      },
      {
        title: 'Ministry of Education Central Sector Scheme',
        documentName: 'MoE_Central_Sector_Guidelines.pdf',
        page: 2,
        section: '2.4 Allocation of Slots (PG)',
        snippet: 'A reserved quota of 10,000 fresh scholarships annually is disbursed to Postgraduate degree candidates in science and computing streams.',
      },
    ],
  },
  {
    topic: 'obc',
    keywords: ['obc', 'category', 'reservation', 'caste'],
    answer:
      'For students belonging to the **Other Backward Classes (OBC)** category:\n\n• **Annual Family Income Cap:** The government ceiling for post-matric benefits is **₹2,00,000 to ₹2,50,000** depending on state vs central funding guidelines.\n• **Minimum Qualifying Marks:** Generally **50% to 55%** in the previous qualifying examination.\n• **Mandatory Document:** An active, digitally verifiable Caste Certificate issued by an Executive Magistrate or Tehsildar with a valid digital barcode/application number.',
    sources: [
      {
        title: 'State Social Welfare Department Guidelines',
        documentName: 'UP_Post_Matric_Guidelines_2025-26.pdf',
        page: 7,
        section: '4.2 Category Verification Protocols',
        snippet: 'Non-creamy layer OBC certificates issued within the past 3 fiscal years are mandatory for income and fee exemption claims.',
      },
    ],
  },
  {
    topic: 'documents',
    keywords: ['document', 'documents', 'certificate', 'upload', 'need'],
    answer:
      'To ensure 100% eligibility compliance and smooth UiPath RPA form filling, prepare the following verified documents in PDF format (under 2MB each):\n\n1. **Aadhaar Card** (Must be linked with your mobile and active DBT bank account)\n2. **Income Certificate** (Current fiscal year, issued by Tehsildar)\n3. **Caste / Reservation Certificate** (If applying under OBC/SC/ST/EWS)\n4. **Previous Marksheets** (Class 10, 12, and Graduation degree marksheet)\n5. **Current College Fee Receipt & Bonafide Letter**\n6. **Bank Account Passbook Copy** showing IFSC and applicant account name\n7. **Domicile / Residence Certificate**',
    sources: [
      {
        title: 'National Scholarship Portal Common Document Verification Standard',
        documentName: 'NSP_Document_Verification_Matrix.pdf',
        page: 3,
        section: 'Annexure B: Checklist',
        snippet: 'Incomplete or unverified document uploads constitute the leading cause (68%) of scholarship application rejections.',
      },
    ],
  },
  {
    topic: 'income',
    keywords: ['income', '2.2', 'lakh', 'earning', 'salary', 'limit'],
    answer:
      'With an annual family income of **₹2,20,000 (₹2.2 Lakhs)**:\n\n✓ **You are fully eligible** for the **Post-Matric Scholarship Scheme** (limit is ₹2.5 Lakhs).\n✓ **You are eligible** for the **Central Sector Scheme** (limit is ₹4.5 Lakhs).\n✓ **You are eligible** for **Merit-cum-Means** (limit is ₹2.5 Lakhs).\n\n*Note:* You remain well below the threshold for all major need-based scholarships. Be sure your Income Certificate was issued after April 1st of the current academic year.',
    sources: [
      {
        title: 'Department of Higher Education Income Guidelines',
        documentName: 'MoE_Central_Sector_Guidelines.pdf',
        page: 5,
        section: '5.1 Means Test Ceilings',
        snippet: 'Gross household income from all sources including agriculture and business shall not exceed ₹4,50,000 per annum.',
      },
    ],
  },
  {
    topic: 'deadline',
    keywords: ['deadline', 'date', 'last date', 'nearest', 'urgent', 'closing'],
    answer:
      'Here are the upcoming scholarship deadlines sorted by urgency:\n\n1. **AICTE Pragati Scholarship for Girls** — Closes **October 15, 2026** (in 21 days)\n2. **UP Post-Matric Scholarship (SC/ST/OBC)** — Closes **October 31, 2026** (in 37 days)\n3. **Central Sector Scheme (MoE)** — Closes **November 15, 2026**\n4. **Merit-cum-Means Scholarship** — Closes **November 30, 2026**\n\n*Recommendation:* Complete your profile and document uploads immediately to prepare your application draft ahead of the rush.',
    sources: [
      {
        title: 'Academic Year 2026-27 Scholarship Calendar',
        documentName: 'NSP_Important_Dates_2026.pdf',
        page: 1,
        section: 'Key Deadlines Table',
        snippet: 'Portal closing dates are strictly enforced; institutes require a minimum of 7 working days prior to final deadline for verification.',
      },
    ],
  },
];

const aiService = {
  getPresetQueries: () => [
    'What scholarships are available for MCA students?',
    'I belong to OBC category. What schemes can I apply for?',
    'What documents do I need to prepare for Post-Matric?',
    'Am I eligible if my family income is ₹2.2 Lakhs?',
    'Which scholarships have the nearest approaching deadline?',
  ],

  askAssistant: async (userQuery, profileContext) => {
    // Simulate RAG vector search in Qdrant + LLM generation latency
    await new Promise((resolve) => setTimeout(resolve, 600));

    const lower = (userQuery || '').toLowerCase();
    const matched = KNOWLEDGE_BASE.find((k) =>
      k.keywords.some((kw) => lower.includes(kw))
    );

    if (matched) {
      return {
        answer: matched.answer,
        sources: matched.sources,
        confidence: 'High',
        retrievalMethod: 'Qdrant Vector Similarity (Cosine: 0.89)',
      };
    }

    // Default contextual answer if no exact keyword match
    return {
      answer: `Based on your query: "${userQuery}", the Assistant searched the scholarship guideline repository.\n\nAccording to your profile (Aditya Sharma, MCA at State Technical University, OBC Category, ₹1.8L income), you qualify for state and central post-matric fee reimbursement schemes.\n\nKey next steps:\n1. Check the **Browse Scholarships** tab to review matching criteria.\n2. Ensure your **Income Certificate** and **College ID** are uploaded in the Documents tab.\n3. Launch the **Eligibility Checker** to verify specific rule parameters.`,
      sources: [
        {
          title: 'General Scholarship Information Bulletin',
          documentName: 'National_Scholarship_Portal_Faq.pdf',
          page: 1,
          section: '1.0 General Eligibility Rules',
          snippet: 'All eligible students can submit one state and one central scholarship application per academic year.',
        },
      ],
      confidence: 'Medium',
      retrievalMethod: 'Qdrant Vector Similarity (Cosine: 0.74)',
    };
  },
};

export default aiService;
