import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { MockApi } from '../../api/mock';
import type { User } from '../../domain';
import { AuthContext, type AuthContextValue } from '../auth/useAuth';
import { ProjectDetailPage } from './ProjectDetailPage';
import { ProjectsPage } from './ProjectsPage';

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

const annotatorUser: User = {
  id: 2,
  username: 'annotator',
  firstName: 'Ann',
  lastName: 'Otator',
  isStaff: false,
  isSuperuser: false,
};

describe('ProjectsPage', () => {
  it('lists projects, filters by search, and lets coordinator create a project', async () => {
    const api = new MockApi();
    render(
      <AuthContext.Provider value={makeAuthValue(api, coordinatorUser)}>
        <MemoryRouter>
          <ProjectsPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByText('test')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: 'Nonexistent' } });
    expect(screen.getByText('No projects match your search.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Search projects'), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText('New project name'), { target: { value: 'Warehouse Safety' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Project' }));

    await waitFor(() => {
      expect(screen.getByText('Warehouse Safety')).toBeInTheDocument();
    });
  });

  it('hides project creation form for non-coordinator', async () => {
    const api = new MockApi();
    render(
      <AuthContext.Provider value={makeAuthValue(api, annotatorUser)}>
        <MemoryRouter>
          <ProjectsPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByText('test')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: 'Create Project' })).not.toBeInTheDocument();
  });
});

describe('ProjectDetailPage', () => {
  it('lists folders, filters by search, and lets coordinator create a folder', async () => {
    const api = new MockApi();
    const projects = await api.listProjects();
    const firstId = projects[0].id;

    render(
      <AuthContext.Provider value={makeAuthValue(api, coordinatorUser)}>
        <MemoryRouter initialEntries={[`/projects/${firstId}`]}>
          <Routes>
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByText(projects[0].name)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('New folder name'), { target: { value: 'Batch 01' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Folder' }));

    await waitFor(() => {
      expect(screen.getByText('Batch 01')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText('Search folders'), { target: { value: 'Missing' } });
    expect(screen.getByText('No folders match your search.')).toBeInTheDocument();
  });
});
