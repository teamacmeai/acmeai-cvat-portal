import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Folder, Project } from '../../domain';
import { Button, Input } from '../../ui';
import { useAuth } from '../auth';
import { TasksPage } from '../tasks';

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const { api, user } = useAuth();
  const isCoordinator = Boolean(user?.isStaff || user?.isSuperuser);

  const [project, setProject] = useState<Project | null>(null);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newFolderName, setNewFolderName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isFinite(projectId)) {
      setError('Invalid project ID');
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    Promise.all([api.getProject(projectId), api.listFolders(projectId)])
      .then(([proj, folderList]) => {
        if (!active) return;
        setProject(proj);
        setFolders(folderList);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load project');
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [api, projectId]);

  const filteredFolders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return folders;
    return folders.filter((f) => f.name.toLowerCase().includes(q));
  }, [folders, search]);

  async function handleCreateFolder(e: FormEvent) {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed || !Number.isFinite(projectId)) return;
    setIsCreating(true);
    setCreateError(null);
    try {
      const created = await api.createFolder(projectId, trimmed);
      setFolders((prev) => [...prev, created]);
      setNewFolderName('');
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create folder');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <section className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/projects" className="text-xs text-neutral-500 hover:underline">
            &larr; Back to Projects
          </Link>
          <h1 className="mt-1 text-xl font-semibold text-neutral-900">
            {project ? project.name : `Project #${id ?? ''}`}
          </h1>
        </div>
        <div className="w-64">
          <Input
            aria-label="Search folders"
            placeholder="Search folders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isCoordinator && (
        <form onSubmit={handleCreateFolder} className="flex flex-wrap items-center gap-3">
          <div className="w-72">
            <Input
              aria-label="New folder name"
              placeholder="New folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={isCreating || !newFolderName.trim()}>
            {isCreating ? 'Creating...' : 'Create Folder'}
          </Button>
          {createError && <span className="text-sm text-red-600">{createError}</span>}
        </form>
      )}

      {isLoading && <p className="text-sm text-neutral-500">Loading folders...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!isLoading && !error && filteredFolders.length === 0 && (
        <p className="text-sm text-neutral-500">
          {search.trim() ? 'No folders match your search.' : 'No folders in this project yet.'}
        </p>
      )}

      {!isLoading && !error && filteredFolders.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFolders.map((folder) => (
            <li
              key={folder.id}
              className="rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
            >
              <div className="font-medium text-neutral-900">{folder.name}</div>
              <p className="mt-1 text-xs text-neutral-500">
                Tasks: {folder.taskCount ?? 0}
              </p>
            </li>
          ))}
        </ul>
      )}

      <TasksPage projectId={projectId} />
    </section>
  );
}
