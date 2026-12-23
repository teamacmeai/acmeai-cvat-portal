import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Task } from '../../domain';
import { useAuth } from '../auth';
import { filterTasks, type TaskFilterState } from './filterTasks';
import { TaskFilters } from './TaskFilters';
import { TaskTable } from './TaskTable';

export interface TasksPageProps {
  projectId?: number;
  folderId?: string;
  onOpenTask?: (task: Task) => void;
}

const INITIAL_FILTERS: TaskFilterState = {
  search: '',
  status: 'all',
  assignee: 'all',
};

export function TasksPage({ projectId, folderId, onOpenTask }: TasksPageProps) {
  const { api } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFilterState>(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    api
      .listTasks(projectId, folderId)
      .then((list) => {
        if (active) setTasks(list);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load tasks');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api, projectId, folderId]);

  const assignees = useMemo(() => {
    const names = new Set<string>();
    for (const task of tasks) {
      if (task.assignee?.username) {
        names.add(task.assignee.username);
      }
    }
    return Array.from(names).sort();
  }, [tasks]);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filters),
    [tasks, filters],
  );

  async function handleOpen(task: Task) {
    if (onOpenTask) {
      onOpenTask(task);
      return;
    }
    try {
      const jobs = await api.listJobs(task.id);
      if (jobs.length > 0) {
        navigate(`/tasks/${task.id}/jobs/${jobs[0].id}`);
        return;
      }
    } catch {
      // Fall back to task route if job lookup fails
    }
    navigate(`/tasks/${task.id}`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-[var(--color-text)]">Tasks</h1>
        <TaskFilters
          filters={filters}
          assignees={assignees}
          onChange={setFilters}
        />
      </div>

      {isLoading && (
        <p className="text-sm text-[var(--color-text-muted)]">Loading tasks...</p>
      )}
      {error && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {error}
        </p>
      )}
      {!isLoading && !error && (
        <TaskTable tasks={filteredTasks} onOpen={handleOpen} />
      )}
    </div>
  );
}
