/**
 * rpaService.js — UiPath Robotic Process Automation Integration Simulator
 * Conforms to SRS §11, §27, §28 and design.md §35.20
 */

const DEFAULT_RPA_RUNS = [
  {
    id: 'RPA-8041',
    applicationId: 101,
    studentName: 'Aditya Sharma',
    scholarshipName: 'Post-Matric Scholarship Scheme for SC/ST/OBC Students',
    status: 'COMPLETED',
    duration: '24s',
    timestamp: 'Sep 20, 2026 · 11:15 AM',
    currentStep: 7,
    totalSteps: 7,
    steps: [
      { name: '1. Read Application Payload', status: 'completed' },
      { name: '2. Launch Simulated Portal', status: 'completed' },
      { name: '3. Student Auth & Session', status: 'completed' },
      { name: '4. Fill Form Fields (28/28)', status: 'completed' },
      { name: '5. Upload Verified Documents (6/6)', status: 'completed' },
      { name: '6. Check Validation Rules', status: 'completed' },
      { name: '7. Save Draft & Export Summary', status: 'completed' },
    ],
    logs: [
      '[11:14:36] [INFO] UiPath Robot Worker #04 initialized.',
      '[11:14:38] [INFO] Extracted verified JSON payload for Applicant #101 (Aditya Sharma).',
      '[11:14:41] [INFO] Navigated to simulated scholarship portal https://simulated-portal.local/apply',
      '[11:14:44] [INFO] Auto-populating section 1: Personal & Demographic Info... Done.',
      '[11:14:48] [INFO] Auto-populating section 2: Academic Marks (MCA 74.8%, 10th 86.4%)... Done.',
      '[11:14:52] [INFO] Auto-populating section 3: Bank Details (Aadhaar DBT linked)... Done.',
      '[11:14:55] [INFO] Uploading 6 mandatory PDF attachments to portal file server... 100% verified.',
      '[11:14:58] [SUCCESS] Pre-submission form validation passed with 0 warnings.',
      '[11:15:00] [SUCCESS] Application draft successfully saved. Acknowledgment Ref: UP-SCH-2026-98124.',
    ],
  },
  {
    id: 'RPA-8042',
    applicationId: 102,
    studentName: 'Rohan Mehra',
    scholarshipName: 'Central Sector Scheme of Scholarships',
    status: 'FAILED',
    duration: '14s',
    timestamp: 'Sep 23, 2026 · 03:40 PM',
    currentStep: 5,
    totalSteps: 7,
    steps: [
      { name: '1. Read Application Payload', status: 'completed' },
      { name: '2. Launch Simulated Portal', status: 'completed' },
      { name: '3. Student Auth & Session', status: 'completed' },
      { name: '4. Fill Form Fields', status: 'completed' },
      { name: '5. Upload Verified Documents', status: 'failed' },
      { name: '6. Check Validation Rules', status: 'upcoming' },
      { name: '7. Save Draft & Export Summary', status: 'upcoming' },
    ],
    logs: [
      '[15:40:10] [INFO] UiPath Robot Worker #02 initialized.',
      '[15:40:12] [INFO] Application record #102 loaded.',
      '[15:40:15] [INFO] Portal session established.',
      '[15:40:18] [INFO] Demographic and course fields populated.',
      '[15:40:22] [ERROR] Upload failed on Step 5: "Domicile_Certificate.pdf" is missing or unverified.',
      '[15:40:24] [FATAL] Process halted per safety guidelines. Retry required after document upload.',
    ],
  },
  {
    id: 'RPA-8043',
    applicationId: 103,
    studentName: 'Priya Patel',
    scholarshipName: 'AICTE Pragati Scholarship Scheme for Girls',
    status: 'COMPLETED',
    duration: '19s',
    timestamp: 'Sep 24, 2026 · 10:10 AM',
    currentStep: 7,
    totalSteps: 7,
    steps: [
      { name: '1. Read Application Payload', status: 'completed' },
      { name: '2. Launch Simulated Portal', status: 'completed' },
      { name: '3. Student Auth & Session', status: 'completed' },
      { name: '4. Fill Form Fields', status: 'completed' },
      { name: '5. Upload Verified Documents', status: 'completed' },
      { name: '6. Check Validation Rules', status: 'completed' },
      { name: '7. Save Draft & Export Summary', status: 'completed' },
    ],
    logs: [
      '[10:10:02] [INFO] UiPath Worker #01 assigned job RPA-8043.',
      '[10:10:05] [INFO] AICTE approved college code verified (1-4829104).',
      '[10:10:10] [INFO] Candidate gender verified: Female. Single girl child declaration attached.',
      '[10:10:15] [INFO] Documents uploaded: 5 files.',
      '[10:10:21] [SUCCESS] Application draft registered in AICTE simulated backend.',
    ],
  },
];

const rpaService = {
  getRuns: async () => {
    const saved = localStorage.getItem('rpa_runs_data');
    if (!saved) {
      localStorage.setItem('rpa_runs_data', JSON.stringify(DEFAULT_RPA_RUNS));
      return DEFAULT_RPA_RUNS;
    }
    return JSON.parse(saved);
  },

  // Simulates real-time animated step-by-step RPA execution
  triggerRun: async (application, onStepProgress) => {
    const runId = `RPA-${Math.floor(1000 + Math.random() * 9000)}`;
    const stepNames = [
      '1. Read Application Data & Payload',
      '2. Launch Simulated Portal (Browser)',
      '3. Authenticate Student Session',
      '4. Auto-Fill Form Fields (28/28)',
      '5. Upload Validated Documents',
      '6. Verify Validation Rules & Checks',
      '7. Save Application Draft & Report',
    ];

    const currentRun = {
      id: runId,
      applicationId: application?.id || 101,
      studentName: application?.applicantDetails?.fullName || 'Aditya Sharma',
      scholarshipName: application?.scholarshipName || 'Post-Matric Scholarship Scheme',
      status: 'RUNNING',
      duration: 'In progress...',
      timestamp: 'Just now',
      currentStep: 1,
      totalSteps: 7,
      steps: stepNames.map((name, i) => ({
        name,
        status: i === 0 ? 'in_progress' : 'upcoming',
      })),
      logs: [`[${new Date().toLocaleTimeString()}] [INFO] UiPath Bot Worker triggered for Run #${runId}`],
    };

    if (onStepProgress) onStepProgress(currentRun);

    // Step through each step with delay
    for (let stepIdx = 0; stepIdx < stepNames.length; stepIdx++) {
      await new Promise((r) => setTimeout(r, 650));

      currentRun.currentStep = stepIdx + 1;
      currentRun.steps = currentRun.steps.map((st, idx) => {
        if (idx < stepIdx) return { ...st, status: 'completed' };
        if (idx === stepIdx) return { ...st, status: 'in_progress' };
        return { ...st, status: 'upcoming' };
      });

      const timestamp = new Date().toLocaleTimeString();
      if (stepIdx === 0) currentRun.logs.push(`[${timestamp}] [INFO] Reading JSON profile and certificates... Done.`);
      if (stepIdx === 1) currentRun.logs.push(`[${timestamp}] [INFO] Opening simulated portal: https://scholarship-portal.mock/apply`);
      if (stepIdx === 2) currentRun.logs.push(`[${timestamp}] [INFO] Auto-logging with student session credentials.`);
      if (stepIdx === 3) currentRun.logs.push(`[${timestamp}] [INFO] Injected 28 form fields (Name, Income, Course, Bank Details).`);
      if (stepIdx === 4) currentRun.logs.push(`[${timestamp}] [INFO] Uploaded 5 verified documents into portal storage.`);
      if (stepIdx === 5) currentRun.logs.push(`[${timestamp}] [SUCCESS] Portal pre-validation returned: 0 errors, 0 warnings.`);
      if (stepIdx === 6) currentRun.logs.push(`[${timestamp}] [SUCCESS] Application draft successfully saved! Ref: NSP-${Math.floor(100000 + Math.random() * 900000)}.`);

      if (onStepProgress) onStepProgress({ ...currentRun });
    }

    // Finalize
    currentRun.status = 'COMPLETED';
    currentRun.duration = '18s';
    currentRun.steps = currentRun.steps.map((st) => ({ ...st, status: 'completed' }));

    const existing = await rpaService.getRuns();
    const updated = [currentRun, ...existing];
    localStorage.setItem('rpa_runs_data', JSON.stringify(updated));

    if (onStepProgress) onStepProgress({ ...currentRun });
    return currentRun;
  },

  retryRun: async (runId, onStepProgress) => {
    const runs = await rpaService.getRuns();
    const target = runs.find((r) => r.id === runId);
    if (!target) return null;

    target.status = 'RUNNING';
    target.steps = target.steps.map((s) => ({ ...s, status: 'completed' }));
    target.logs.push(`[${new Date().toLocaleTimeString()}] [INFO] Retrying step 5: Upload Verified Documents...`);
    target.logs.push(`[${new Date().toLocaleTimeString()}] [SUCCESS] Missing document bypassed or re-supplied. Step resolved.`);
    target.status = 'COMPLETED';

    const updated = runs.map((r) => (r.id === runId ? target : r));
    localStorage.setItem('rpa_runs_data', JSON.stringify(updated));
    return target;
  },
};

export default rpaService;
