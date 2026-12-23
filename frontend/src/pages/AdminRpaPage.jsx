import { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import AutomationStepRow from '../components/application/AutomationStepRow';
import { useToast } from '../context/ToastContext';
import rpaService from '../services/rpaService';

export default function AdminRpaPage() {
  const { addToast } = useToast();
  const [runs, setRuns] = useState(null);
  const [liveRun, setLiveRun] = useState(null);
  const [isTriggering, setIsTriggering] = useState(false);

  useEffect(() => {
    rpaService.getRuns().then(setRuns).catch(() => setRuns([]));
  }, []);

  const visibleRuns = liveRun ? [liveRun, ...(runs || []).filter((r) => r.id !== liveRun.id)] : (runs || []);

  async function handleTrigger() {
    setIsTriggering(true);
    try {
      const demoApplication = {
        id: 'APP-' + Math.floor(1000 + Math.random() * 9000),
        scholarshipName: 'Post-Matric Scholarship Scheme for SC/ST/OBC Students',
        applicantDetails: { fullName: 'Demo Applicant' },
      };
      await rpaService.triggerRun(demoApplication, (progress) => {
        setLiveRun({ ...progress });
        if (progress.status !== 'RUNNING') {
          rpaService.getRuns().then(setRuns).catch(() => {});
        }
      });
      addToast({ title: 'RPA run completed', message: 'Demo automation run finished successfully.', type: 'success' });
    } finally {
      setIsTriggering(false);
      setLiveRun(null);
    }
  }

  async function handleRetry(runId) {
    await rpaService.retryRun(runId);
    setRuns(await rpaService.getRuns());
    addToast({ title: 'Retry queued', message: `Run ${runId} retried.`, type: 'info' });
  }

  return (
    <AppShell title="RPA Automation">
      <section className="card mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-h3 font-semibold text-text-primary">UiPath Worker Runs</h2>
          <p className="text-body-sm text-text-secondary">
            Simulated portal automation jobs for scholarship application submission.
          </p>
        </div>
        <Button onClick={handleTrigger} loading={isTriggering}>
          Trigger Demo Run
        </Button>
      </section>

      {!runs && !liveRun && <p role="status">Loading automation runs…</p>}
      {visibleRuns.length === 0 && runs && (
        <p className="text-body-sm text-text-secondary">No automation runs yet. Trigger a demo run above.</p>
      )}
      {visibleRuns.map((run) => (
        <AutomationStepRow key={run.id} run={run} onRetryStep={handleRetry} />
      ))}
    </AppShell>
  );
}
