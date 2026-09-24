/**
 * auditService.js — System Audit Logging Service
 * Conforms to SRS §33 and design.md §35.21
 */

const DEFAULT_AUDIT_LOGS = [
  {
    id: 'AUD-9021',
    actor: 'aditya.sharma@scholarassist.edu',
    role: 'STUDENT',
    action: 'ELIGIBILITY_EVALUATION',
    entity: 'Scholarship #1 (UP Post-Matric)',
    timestamp: '2026-09-24 10:45:12',
    ipAddress: '192.168.1.104',
    status: 'SUCCESS',
    details: {
      inputData: { income: 180000, category: 'OBC', score: 74.8, state: 'UP' },
      ruleEngineResult: 'PASS',
      evaluatedConditionsCount: 5,
    },
  },
  {
    id: 'AUD-9020',
    actor: 'UiPath-Worker-Robot-04',
    role: 'SYSTEM_WORKER',
    action: 'RPA_EXECUTION',
    entity: 'Application #101',
    timestamp: '2026-09-24 09:15:30',
    ipAddress: '10.0.4.12',
    status: 'SUCCESS',
    details: {
      targetPortal: 'https://simulated-portal.local/apply',
      fieldsFilled: 28,
      attachmentsUploaded: 6,
      executionDurationSeconds: 24,
    },
  },
  {
    id: 'AUD-9019',
    actor: 'admin@scholarassist.edu',
    role: 'ADMIN',
    action: 'RULE_UPDATED',
    entity: 'EligibilityRule #4',
    timestamp: '2026-09-23 16:20:00',
    ipAddress: '192.168.1.20',
    status: 'SUCCESS',
    details: {
      fieldModified: 'annualIncomeThreshold',
      previousValue: '200000',
      newValue: '250000',
      reason: 'State welfare order amendment 2026',
    },
  },
  {
    id: 'AUD-9018',
    actor: 'admin@scholarassist.edu',
    role: 'ADMIN',
    action: 'DOCUMENT_INGESTED',
    entity: 'UP_Post_Matric_Guidelines_2025-26.pdf',
    timestamp: '2026-09-22 14:10:45',
    ipAddress: '192.168.1.20',
    status: 'SUCCESS',
    details: {
      collection: 'scholarship_chunks',
      chunksExtracted: 48,
      vectorDimension: 384,
      indexingLatencyMs: 820,
    },
  },
  {
    id: 'AUD-9017',
    actor: 'student@scholarassist.edu',
    role: 'STUDENT',
    action: 'USER_LOGIN',
    entity: 'User #2',
    timestamp: '2026-09-22 11:00:21',
    ipAddress: '192.168.1.104',
    status: 'SUCCESS',
    details: {
      authProvider: 'JWT_BEARER',
      tokenExpirySeconds: 86400,
    },
  },
];

const auditService = {
  getAuditLogs: async () => {
    const saved = localStorage.getItem('audit_logs_data');
    if (!saved) {
      localStorage.setItem('audit_logs_data', JSON.stringify(DEFAULT_AUDIT_LOGS));
      return DEFAULT_AUDIT_LOGS;
    }
    return JSON.parse(saved);
  },

  logAction: async (action, entity, details) => {
    const all = await auditService.getAuditLogs();
    const newEntry = {
      id: `AUD-${Math.floor(1000 + Math.random() * 9000)}`,
      actor: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : 'anonymous@user',
      role: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).role : 'USER',
      action,
      entity,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: '127.0.0.1',
      status: 'SUCCESS',
      details,
    };
    const updated = [newEntry, ...all];
    localStorage.setItem('audit_logs_data', JSON.stringify(updated));
    return newEntry;
  },
};

export default auditService;
