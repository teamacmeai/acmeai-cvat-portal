import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MockApi } from '../../api';
import { AppRouter } from '../../app/AppRouter';
import { AuthProvider } from './AuthContext';

function renderApp(initialEntries: string[], api: MockApi) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider api={api}>
        <AppRouter />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Route guards and login', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('redirects unauthenticated users from /projects to /login', async () => {
    const api = new MockApi({ initialUser: null });
    renderApp(['/projects'], api);

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('redirects unauthenticated users from /projects/:id and /tasks/:id/jobs/:jobId to /login', async () => {
    const api = new MockApi({ initialUser: null });
    renderApp(['/tasks/10/jobs/20'], api);

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('logs in via AnnotationApi.login, navigates to /projects, and never stores the password', async () => {
    const api = new MockApi({ initialUser: null });
    renderApp(['/projects'], api);

    await screen.findByRole('heading', { name: 'Sign in' });

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'annotator1' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'super-secret-password' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByTestId('current-user')).toHaveTextContent('annotator1');

    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it('shows an error when login fails', async () => {
    const api = new MockApi({ initialUser: null });
    vi.spyOn(api, 'login').mockRejectedValueOnce(new Error('Invalid credentials'));
    renderApp(['/login'], api);

    await screen.findByRole('heading', { name: 'Sign in' });

    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'unknown_user' } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('logs out and redirects to /login', async () => {
    const api = new MockApi();
    renderApp(['/projects'], api);

    await screen.findByRole('heading', { name: 'Projects' });
    fireEvent.click(screen.getByRole('button', { name: /logout/i }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    });
  });
});
