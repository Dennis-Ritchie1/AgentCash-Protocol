export interface AuditEntry {
  id: number;
  event: string;
  subject: string;
  actor?: string;
  meta?: Record<string, unknown>;
  created_at: string;
}

const entries: AuditEntry[] = [];
let nextId = 1;

export function record(event: string, subject: string, actor?: string, meta?: Record<string, unknown>): AuditEntry {
  const entry: AuditEntry = {
    id: nextId++,
    event,
    subject,
    actor,
    meta,
    created_at: new Date().toISOString(),
  };
  entries.push(entry);
  return entry;
}

export function list(limit = 50): AuditEntry[] {
  return entries.slice(-limit).reverse();
}

export function listBySubject(subject: string): AuditEntry[] {
  return entries.filter((e) => e.subject === subject).reverse();
}
