import type { JobStatus, Task } from '../../domain';

export interface TaskFilterState {
  search: string;
  status: JobStatus | 'all';
  assignee: string; // 'all', 'unassigned', or username
}

export function filterTasks(tasks: Task[], filters: TaskFilterState): Task[] {
  const q = filters.search.trim().toLowerCase();
  return tasks.filter((task) => {
    if (q && !task.name.toLowerCase().includes(q)) {
      return false;
    }
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.assignee === 'unassigned') {
      if (task.assignee !== null) return false;
    } else if (filters.assignee !== 'all') {
      if (task.assignee?.username !== filters.assignee) return false;
    }
    return true;
  });
}
