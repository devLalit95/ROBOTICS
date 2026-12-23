import { catalogRequest } from './catalogApi';

const QUICK_ACTIONS = [
  { label: 'Find scholarships', intent: 'SEARCH', question: 'Find available scholarships' },
  { label: 'Check eligibility', intent: 'ELIGIBILITY', question: 'Check my eligibility for this scholarship' },
  { label: 'Explain guideline', intent: 'GUIDELINE_QA', question: 'Explain the key eligibility rules in the guideline' },
  { label: 'Required documents', intent: 'DOCUMENTS', question: 'What documents are required?' },
  { label: 'Upcoming deadlines', intent: 'DEADLINES', question: 'What are the upcoming deadlines?' },
];

const aiService = {
  getQuickActions: () => QUICK_ACTIONS,

  listPublishedScholarships: () => catalogRequest('/scholarships?page=0&size=50'),

  queryAssistant: ({ question, intent = 'AUTO', versionId = null, applicationType = 'FRESH' }) =>
    catalogRequest('/assistant/query', {
      method: 'POST',
      body: JSON.stringify({
        question,
        intent,
        versionId: versionId || null,
        applicationType,
      }),
    }),
};

export default aiService;
