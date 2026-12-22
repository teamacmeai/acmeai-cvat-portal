import { Link, Outlet, useNavigate } from 'react-router-dom';
import { Button } from '../ui';
import { useAuth } from '../features/auth';

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', minHeight: '100vh', color: 'var(--text-primary)' }}>
      <aside
        aria-label="Sidebar"
        style={{
          borderRight: '1px solid var(--border-subtle)',
          padding: '16px',
          background: 'var(--bg-surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ fontWeight: 600, fontSize: '1rem' }}>AcmeAI Portal</div>
        <nav aria-label="Primary">
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '6px' }}>
            <li>
              <Link to="/projects">Projects</Link>
            </li>
          </ul>
        </nav>
      </aside>

      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header
          style={{
            height: '56px',
            borderBottom: '1px solid var(--border-subtle)',
            padding: '0 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--bg-surface)',
          }}
        >
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Annotation Workspace
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span data-testid="current-user">{user?.username}</span>
            <Button type="button" variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </header>

        <main style={{ flex: 1, padding: '20px', background: 'var(--bg-canvas)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
