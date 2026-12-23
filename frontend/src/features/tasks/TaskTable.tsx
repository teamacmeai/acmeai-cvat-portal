import type { Task } from '../../domain';
import { Button } from '../../ui';

export interface TaskTableProps {
  tasks: Task[];
  onOpen: (task: Task) => void;
}

export function TaskTable({ tasks, onOpen }: TaskTableProps) {
  if (tasks.length === 0) {
    return (
      <p className="py-6 text-sm text-[var(--color-text-muted)]">
        No tasks match the current filters.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-md border border-[var(--color-border)]">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-xs uppercase text-[var(--color-text-muted)]">
          <tr>
            <th className="px-4 py-3 font-medium">Task</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Assignee</th>
            <th className="px-4 py-3 font-medium text-right">Frames</th>
            <th className="px-4 py-3 font-medium text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-border)]">
          {tasks.map((task) => (
            <tr key={task.id} className="hover:bg-[var(--color-surface-elevated)]">
              <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                {task.name}
              </td>
              <td className="px-4 py-3 capitalize text-[var(--color-text-muted)]">
                {task.status}
              </td>
              <td className="px-4 py-3 text-[var(--color-text-muted)]">
                {task.assignee ? task.assignee.username : 'Unassigned'}
              </td>
              <td className="px-4 py-3 text-right tabular-nums text-[var(--color-text-muted)]">
                {task.size ?? 0}
              </td>
              <td className="px-4 py-3 text-right">
                <Button size="sm" onClick={() => onOpen(task)}>
                  Open
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
