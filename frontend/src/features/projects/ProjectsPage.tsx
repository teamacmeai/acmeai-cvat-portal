import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Project } from '../../domain';
import { Button, Input } from '../../ui';
import { useAuth } from '../auth';

export function ProjectsPage() {
  const { api, user } = useAuth();
  const isCoordinator = Boolean(user?.isStaff || user?.isSuperuser);

  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError(null);
    api
      .listProjects()
      .then((list) => {
        if (active) setProjects(list);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load projects');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [api]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, search]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setIsCreating(true);
    setCreateError(null);
    try {
      const created = await api.createProject(trimmed);
      setProjects((prev) => [...prev, created]);
      setNewName('');
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <section className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-semibold text-neutral-900">Projects</h1>
        <div className="w-64">
          <Input
            aria-label="Search projects"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isCoordinator && (
        <form onSubmit={handleCreate} className="flex flex-wrap items-center gap-3">
          <div className="w-72">
            <Input
              aria-label="New project name"
              placeholder="New project name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={isCreating || !newName.trim()}>
            {isCreating ? 'Creating...' : 'Create Project'}
          </Button>
          {createError && <span className="text-sm text-red-600">{createError}</span>}
        </form>
      )}

      {isLoading && <p className="text-sm text-neutral-500">Loading projects...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!isLoading && !error && filtered.length === 0 && (
        <p className="text-sm text-neutral-500">
          {search.trim() ? 'No projects match your search.' : 'No projects yet.'}
        </p>
      )}

      {!isLoading && !error && filtered.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <li
              key={project.id}
              className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
            >
              <Link
                to={`/projects/${project.id}`}
                className="block font-medium text-neutral-900 hover:underline"
              >
                {project.name}
              </Link>
              <p className="mt-1 text-xs text-neutral-500">Status: {project.status}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
