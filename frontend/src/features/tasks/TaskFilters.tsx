import type { JobStatus } from '../../domain';
import { Input } from '../../ui';
import type { TaskFilterState } from './filterTasks';

export interface TaskFiltersProps {
  filters: TaskFilterState;
  assignees: string[];
  onChange: (next: TaskFilterState) => void;
}

const STATUS_OPTIONS: Array<{ value: JobStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'annotation', label: 'Annotation' },
  { value: 'validation', label: 'Validation' },
  { value: 'completed', label: 'Completed' },
];

export function TaskFilters({ filters, assignees, onChange }: TaskFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Input
        aria-label="Search tasks"
        placeholder="Search tasks..."
        value={filters.search}
        onChange={(e) => onChange({ ...filters, search: e.target.value })}
        className="w-60"
      />

      <select
        aria-label="Filter by status"
        value={filters.status}
        onChange={(e) =>
          onChange({ ...filters, status: e.target.value as JobStatus | 'all' })
        }
        className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by assignee"
        value={filters.assignee}
        onChange={(e) => onChange({ ...filters, assignee: e.target.value })}
        className="h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text)]"
      >
        <option value="all">All assignees</option>
        <option value="unassigned">Unassigned</option>
        {assignees.map((username) => (
          <option key={username} value={username}>
            {username}
          </option>
        ))}
      </select>
    </div>
  );
}
