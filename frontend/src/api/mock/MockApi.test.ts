import { describe, expect, it } from 'vitest';
import { createAnnotationApi, resolveApiMode } from '../index';
import { MockApi } from './MockApi';

describe('MockApi contract', () => {
  it('supports auth lifecycle (getCurrentUser, logout, login)', async () => {
    const api = new MockApi();
    const initial = await api.getCurrentUser();
    expect(initial?.username).toBe('acmeai');

    await api.logout();
    expect(await api.getCurrentUser()).toBeNull();

    const loggedIn = await api.login('reviewer', 'secret');
    expect(loggedIn.username).toBe('reviewer');
    expect((await api.getCurrentUser())?.username).toBe('reviewer');
  });

  it('lists and fetches projects, folders, tasks, jobs, and labels', async () => {
    const api = new MockApi();
    const projects = await api.listProjects();
    expect(projects).toHaveLength(1);
    expect((await api.getProject(1)).name).toBe('test');

    const folders = await api.listFolders(1);
    expect(folders).toHaveLength(1);

    const tasks = await api.listTasks(1, 'folder-1');
    expect(tasks).toHaveLength(1);
    expect((await api.getTask(2)).name).toBe('sample_test_task');

    const jobs = await api.listJobs(2);
    expect(jobs).toHaveLength(1);
    expect((await api.getJob(2)).frameCount).toBe(2);

    const labels = await api.listLabels(1, 2);
    expect(labels.map((l) => l.name)).toEqual(['car', 'person']);
  });

  it('updates job status and stage', async () => {
    const api = new MockApi();
    const updated = await api.updateJobStatus(2, 'validation', 'validation');
    expect(updated.status).toBe('validation');
    expect(updated.stage).toBe('validation');
    expect((await api.getJob(2)).status).toBe('validation');
  });

  it('returns frames, frame image URLs, and saves annotations with assigned IDs', async () => {
    const api = new MockApi();
    const frames = await api.getJobFrames(2);
    expect(frames).toHaveLength(2);
    expect(api.getFrameImageUrl(2, 0)).toContain('data:image/svg+xml');

    const initial = await api.getAnnotations(2);
    expect(initial.shapes).toHaveLength(2);

    const saved = await api.saveAnnotations(2, {
      ...initial,
      shapes: [
        ...initial.shapes,
        {
          id: null,
          labelId: 2,
          type: 'rectangle',
          frame: 0,
          group: 0,
          source: 'manual',
          occluded: false,
          outside: false,
          zOrder: 1,
          rotation: 0,
          points: [10, 20, 100, 200],
          attributes: [],
        },
      ],
    });

    expect(saved.version).toBe(initial.version + 1);
    expect(saved.shapes).toHaveLength(3);
    expect(saved.shapes[2].id).not.toBeNull();
  });

  it('supports configurable delay and forced failure', async () => {
    const api = new MockApi({ delayMs: 25 });
    const start = Date.now();
    await api.listProjects();
    expect(Date.now() - start).toBeGreaterThanOrEqual(20);

    api.setForcedError('Simulated 503');
    await expect(api.listProjects()).rejects.toThrow('Simulated 503');
  });
});

describe('VITE_API_MODE adapter selection', () => {
  it('defaults to mock and selects cvat when configured', () => {
    expect(resolveApiMode(undefined)).toBe('mock');
    expect(resolveApiMode('mock')).toBe('mock');
    expect(resolveApiMode('cvat')).toBe('cvat');

    expect(createAnnotationApi('mock')).toBeInstanceOf(MockApi);
    expect(() => createAnnotationApi('cvat')).toThrow(/not implemented yet/i);
  });
});
