import { useEffect, useMemo, useState } from 'react';
import AppShell from '../layouts/AppShell';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import StatusBadge from '../components/ui/StatusBadge';
import auditService from '../services/auditService';

export default function AdminAuditPage() {
  const [logs, setLogs] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    auditService.getAuditLogs().then(setLogs).catch(() => setLogs([]));
  }, []);

  const filtered = useMemo(() => {
    if (!logs) return [];
    const term = search.trim().toLowerCase();
    return logs.filter((entry) => {
      if (statusFilter && entry.status !== statusFilter) return false;
      if (!term) return true;
      return [entry.actor, entry.action, entry.entity, entry.id]
        .some((field) => String(field || '').toLowerCase().includes(term));
    });
  }, [logs, search, statusFilter]);

  return (
    <AppShell title="System Audit Logs">
      <section className="card mb-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            name="audit-search"
            label="Search logs"
            type="search"
            placeholder="Actor, action, entity, or log ID…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <Select
            name="audit-status"
            label="Status"
            placeholder="All statuses"
            options={[
              { value: 'SUCCESS', label: 'Success' },
              { value: 'FAILURE', label: 'Failure' },
              { value: 'PENDING', label: 'Pending' },
            ]}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          />
        </div>
      </section>

      {!logs && <p role="status">Loading audit logs…</p>}
      {logs && filtered.length === 0 && (
        <p className="text-body-sm text-text-secondary">No audit entries match the current filters.</p>
      )}

      <ul className="space-y-3">
        {filtered.map((entry) => (
          <li key={entry.id} className="card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-body-sm font-semibold text-text-primary">{entry.action}</span>
                  <StatusBadge status={entry.status} />
                </div>
                <p className="text-caption text-text-secondary mt-1">
                  {entry.id} · {entry.actor} ({entry.role}) · {entry.entity}
                </p>
                <p className="text-caption text-text-muted mt-1">
                  {entry.timestamp} · IP {entry.ipAddress}
                </p>
                {entry.details && (
                  <details className="mt-2">
                    <summary className="text-caption text-text-link cursor-pointer">Details</summary>
                    <pre className="text-caption mt-1 p-2 overflow-auto"
                      style={{ backgroundColor: 'var(--color-surface-sunken)', borderRadius: 'var(--radius-sm, 4px)' }}>
                      {JSON.stringify(entry.details, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
