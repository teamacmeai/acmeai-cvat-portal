import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { MockApi } from '../../api/mock';
import type { Task, User } from '../../domain';
import { AuthContext, type AuthContextValue } from '../auth/useAuth';
import { filterTasks } from './filterTasks';
import { TasksPage } from './TasksPage';

function makeAuthValue(api: MockApi, user: User): AuthContextValue {
  return {
    api,
    user,
    isLoading: false,
    login: async () => user,
    logout: async () => {},
  };
}

const coordinatorUser: User = {
  id: 1,
  username: 'coord',
  firstName: 'Coord',
  lastName: 'User',
  isStaff: true,
  isSuperuser: false,
};

const sampleTasks: Task[] = [
  {
    id: 101,
    name: 'Street Signs Batch A',
    projectId: 1,
    owner: coordinatorUser,
    assignee: {
      id: 2,
      username: 'alice',
      firstName: 'Alice',
      lastName: 'A',
      isStaff: false,
      isSuperuser: false,
    },
    status: 'annotation',
    createdDate: '2026-01-01T00:00:00Z',
    updatedDate: '2026-01-01T00:00:00Z',
    size: 42,
  },
  {
    id: 102,
    name: 'Highway Lanes Batch B',
    projectId: 1,
    owner: coordinatorUser,
    assignee: null,
    status: 'validation',
    createdDate: '2026-01-02T00:00:00Z',
    updatedDate: '2026-01-02T00:00:00Z',
    size: 18,
  },
  {
    id: 103,
    name: 'Night Pedestrians',
    projectId: 1,
    owner: coordinatorUser,
    assignee: {
      id: 3,
      username: 'bob',
      firstName: 'Bob',
      lastName: 'B',
      isStaff: false,
      isSuperuser: false,
    },
    status: 'completed',
    createdDate: '2026-01-03T00:00:00Z',
    updatedDate: '2026-01-03T00:00:00Z',
    size: 100,
  },
];

describe('filterTasks', () => {
  it('filters by search, status, and assignee', () => {
    expect(
      filterTasks(sampleTasks, { search: 'highway', status: 'all', assignee: 'all' }),
    ).toHaveLength(1);

    expect(
      filterTasks(sampleTasks, { search: '', status: 'completed', assignee: 'all' }),
    ).toHaveLength(1);

    expect(
      filterTasks(sampleTasks, { search: '', status: 'all', assignee: 'unassigned' }),
    ).toHaveLength(1);

    expect(
      filterTasks(sampleTasks, { search: '', status: 'all', assignee: 'alice' }),
    ).toHaveLength(1);
  });
});

describe('TasksPage', () => {
  it('renders tasks, filters by status/assignee/search, and triggers Open action', async () => {
    const api = new MockApi();
    vi.spyOn(api, 'listTasks').mockResolvedValue(sampleTasks);
    const onOpenTask = vi.fn();

    render(
      <AuthContext.Provider value={makeAuthValue(api, coordinatorUser)}>
        <MemoryRouter>
          <TasksPage onOpenTask={onOpenTask} />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Street Signs Batch A')).toBeInTheDocument();
    });

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Unassigned' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: 'completed' },
    });
    expect(screen.getByText('Night Pedestrians')).toBeInTheDocument();
    expect(screen.queryByText('Street Signs Batch A')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter by status'), {
      target: { value: 'all' },
    });
    fireEvent.change(screen.getByLabelText('Filter by assignee'), {
      target: { value: 'unassigned' },
    });
    expect(screen.getByText('Highway Lanes Batch B')).toBeInTheDocument();
    expect(screen.queryByText('Night Pedestrians')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Filter by assignee'), {
      target: { value: 'all' },
    });
    fireEvent.change(screen.getByLabelText('Search tasks'), {
      target: { value: 'Street' },
    });
    expect(screen.getByText('Street Signs Batch A')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Open' }));
    expect(onOpenTask).toHaveBeenCalledWith(sampleTasks[0]);
  });
});
