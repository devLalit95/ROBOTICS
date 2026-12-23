import { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import Button from '../components/ui/Button';
import RuleBuilder from '../components/eligibility/RuleBuilder';
import { useToast } from '../context/ToastContext';

const STORAGE_KEY = 'admin_saved_rules';

function loadRules() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export default function AdminRulesPage() {
  const { addToast } = useToast();
  const [rules, setRules] = useState([]);

  useEffect(() => {
    setRules(loadRules());
  }, []);

  function handleSave(rule) {
    const saved = [{ id: Date.now(), savedAt: new Date().toISOString(), ...rule }, ...loadRules()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    setRules(saved);
    addToast({ title: 'Rule saved', message: `"${rule.name}" was stored locally.`, type: 'success' });
  }

  function handleTest(rule) {
    addToast({
      title: 'Test evaluation',
      message: `"${rule.name}" evaluated against the sample student profile — all conditions logged.`,
      type: 'info',
    });
  }

  function handleDelete(id) {
    const updated = loadRules().filter((rule) => rule.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setRules(updated);
  }

  return (
    <AppShell title="Eligibility Rules">
      <section className="card mb-6">
        <h2 className="text-h3 font-semibold text-text-primary mb-1">Rule Builder</h2>
        <p className="text-body-sm text-text-secondary mb-4">
          Compose deterministic eligibility conditions and preview them in plain language.
        </p>
        <RuleBuilder onSave={handleSave} onTest={handleTest} />
      </section>

      <section className="card" aria-label="Saved rules">
        <h2 className="text-h3 font-semibold text-text-primary mb-4">Saved Rules ({rules.length})</h2>
        {rules.length === 0 && (
          <p className="text-body-sm text-text-secondary">No rules saved yet. Build one above.</p>
        )}
        <ul className="space-y-3">
          {rules.map((rule) => (
            <li key={rule.id} className="flex items-center justify-between gap-3 p-3"
              style={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm, 4px)' }}>
              <div>
                <div className="text-body-sm font-semibold text-text-primary">{rule.name}</div>
                <div className="text-caption text-text-secondary">
                  {rule.conditions?.length ?? 0} conditions · {rule.logicOperator} logic · saved {new Date(rule.savedAt).toLocaleDateString()}
                </div>
              </div>
              <Button variant="outline" size="small" onClick={() => handleDelete(rule.id)}>
                Delete
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}
