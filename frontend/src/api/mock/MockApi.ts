import type {
  AnnotationData,
  Folder,
  Frame,
  Job,
  JobStage,
  JobStatus,
  Label,
  Project,
  Task,
  User,
} from '../../domain';
import type { AnnotationApi } from '../AnnotationApi';
import {
  MOCK_ANNOTATIONS,
  MOCK_FOLDERS,
  MOCK_FRAMES,
  MOCK_JOBS,
  MOCK_LABELS,
  MOCK_PROJECTS,
  MOCK_TASKS,
  MOCK_USER,
} from './fixtures';

export interface MockApiOptions {
  /** Simulated network latency in milliseconds (default: 0). */
  delayMs?: number;
  /** Probability [0, 1] of a simulated failure per call (default: 0). */
  failureRate?: number;
  /** Force all calls to fail with this error message when set. */
  forcedError?: string | null;
  /** Initial authenticated user (default: MOCK_USER). */
  initialUser?: User | null;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Stateful in-memory mock implementation of AnnotationApi backed by
 * sanitized CVAT sample fixtures.
 */
export class MockApi implements AnnotationApi {
  private delayMs: number;
  private failureRate: number;
  private forcedError: string | null;

  private currentUser: User | null;
  private projects: Project[];
  private folders: Folder[];
  private tasks: Task[];
  private jobs: Job[];
  private labels: Label[];
  private framesByJob: Record<number, Frame[]>;
  private annotationsByJob: Record<number, AnnotationData>;
  private nextShapeId = 100;

  constructor(options: MockApiOptions = {}) {
    this.delayMs = options.delayMs ?? 0;
    this.failureRate = options.failureRate ?? 0;
    this.forcedError = options.forcedError ?? null;

    this.currentUser =
      options.initialUser === undefined ? clone(MOCK_USER) : clone(options.initialUser);
    this.projects = clone(MOCK_PROJECTS);
    this.folders = clone(MOCK_FOLDERS);
    this.tasks = clone(MOCK_TASKS);
    this.jobs = clone(MOCK_JOBS);
    this.labels = clone(MOCK_LABELS);
    this.framesByJob = clone(MOCK_FRAMES);
    this.annotationsByJob = clone(MOCK_ANNOTATIONS);
  }

  setDelay(delayMs: number): void {
    this.delayMs = delayMs;
  }

  setFailureRate(failureRate: number): void {
    this.failureRate = failureRate;
  }

  setForcedError(message: string | null): void {
    this.forcedError = message;
  }

  private async simulateNetwork(): Promise<void> {
    if (this.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    }
    if (this.forcedError) {
      throw new Error(this.forcedError);
    }
    if (this.failureRate > 0 && Math.random() < this.failureRate) {
      throw new Error('MockApi simulated network failure');
    }
  }

  async login(username: string, password?: string): Promise<User> {
    void password;
    await this.simulateNetwork();
    if (!username.trim()) {
      throw new Error('Username is required');
    }
    this.currentUser = {
      ...clone(MOCK_USER),
      username,
    };
    return clone(this.currentUser);
  }

  async logout(): Promise<void> {
    await this.simulateNetwork();
    this.currentUser = null;
  }

  async getCurrentUser(): Promise<User | null> {
    await this.simulateNetwork();
    return this.currentUser ? clone(this.currentUser) : null;
  }

  async listProjects(): Promise<Project[]> {
    await this.simulateNetwork();
    return clone(this.projects);
  }

  async getProject(projectId: number): Promise<Project> {
    await this.simulateNetwork();
    const project = this.projects.find((p) => p.id === projectId);
    if (!project) {
      throw new Error(`Project ${projectId} not found`);
    }
    return clone(project);
  }

  async listFolders(projectId: number): Promise<Folder[]> {
    await this.simulateNetwork();
    return clone(this.folders.filter((f) => f.projectId === projectId));
  }

  async createProject(name: string): Promise<Project> {
    await this.simulateNetwork();
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error('Project name is required');
    }
    const now = new Date().toISOString();
    const nextId = this.projects.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const created: Project = {
      id: nextId,
      name: trimmed,
      owner: this.currentUser,
      assignee: null,
      status: 'annotation',
      createdDate: now,
      updatedDate: now,
      dimension: '2d',
    };
    this.projects.push(created);
    return clone(created);
  }

  async createFolder(
    projectId: number,
    name: string,
    parentId?: string | null,
  ): Promise<Folder> {
    await this.simulateNetwork();
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error('Folder name is required');
    }
    const projectExists = this.projects.some((p) => p.id === projectId);
    if (!projectExists) {
      throw new Error(`Project ${projectId} not found`);
    }
    const created: Folder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      projectId,
      parentId: parentId ?? null,
      taskCount: 0,
    };
    this.folders.push(created);
    return clone(created);
  }

  async listTasks(projectId?: number, folderId?: string): Promise<Task[]> {
    await this.simulateNetwork();
    return clone(
      this.tasks.filter((t) => {
        if (projectId !== undefined && t.projectId !== projectId) return false;
        if (folderId !== undefined && t.folderId !== folderId) return false;
        return true;
      }),
    );
  }

  async getTask(taskId: number): Promise<Task> {
    await this.simulateNetwork();
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) {
      throw new Error(`Task ${taskId} not found`);
    }
    return clone(task);
  }

  async listJobs(taskId: number): Promise<Job[]> {
    await this.simulateNetwork();
    return clone(this.jobs.filter((j) => j.taskId === taskId));
  }

  async getJob(jobId: number): Promise<Job> {
    await this.simulateNetwork();
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }
    return clone(job);
  }

  async updateJobStatus(jobId: number, status: JobStatus, stage?: JobStage): Promise<Job> {
    await this.simulateNetwork();
    const job = this.jobs.find((j) => j.id === jobId);
    if (!job) {
      throw new Error(`Job ${jobId} not found`);
    }
    job.status = status;
    if (stage !== undefined) {
      job.stage = stage;
    }
    return clone(job);
  }

  async listLabels(projectId?: number, taskId?: number): Promise<Label[]> {
    await this.simulateNetwork();
    return clone(
      this.labels.filter((l) => {
        if (projectId !== undefined && l.projectId !== projectId) return false;
        if (taskId !== undefined && l.taskId !== taskId) return false;
        return true;
      }),
    );
  }

  async getJobFrames(jobId: number): Promise<Frame[]> {
    await this.simulateNetwork();
    const frames = this.framesByJob[jobId];
    if (!frames) {
      throw new Error(`Frames for job ${jobId} not found`);
    }
    return clone(frames);
  }

  getFrameImageUrl(jobId: number, frameIndex: number): string {
    const frames = this.framesByJob[jobId];
    const frame = frames?.[frameIndex];
    const width = frame?.width ?? 800;
    const height = frame?.height ?? 600;
    const label = encodeURIComponent(`Job ${jobId} · Frame ${frameIndex}`);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#1e2430"/><text x="50%" y="50%" fill="#94a3b8" font-family="sans-serif" font-size="36" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }

  async getAnnotations(jobId: number): Promise<AnnotationData> {
    await this.simulateNetwork();
    const data = this.annotationsByJob[jobId];
    if (!data) {
      return { version: 0, shapes: [] };
    }
    return clone(data);
  }

  async saveAnnotations(jobId: number, data: AnnotationData): Promise<AnnotationData> {
    await this.simulateNetwork();
    const saved: AnnotationData = clone({
      ...data,
      version: data.version + 1,
      shapes: data.shapes.map((shape) =>
        shape.id === null ? { ...shape, id: this.nextShapeId++ } : shape,
      ),
    });
    this.annotationsByJob[jobId] = saved;
    return clone(saved);
  }
}
