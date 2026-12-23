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
} from '../domain';

/**
 * Single API boundary between the UI and the backend (mock or CVAT).
 * UI code must only talk to the backend through this interface.
 */
export interface AnnotationApi {
  // Auth
  login(username: string, password: string): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;

  // Projects & Folders
  listProjects(): Promise<Project[]>;
  getProject(projectId: number): Promise<Project>;
  createProject(name: string): Promise<Project>;
  listFolders(projectId: number): Promise<Folder[]>;
  createFolder(projectId: number, name: string, parentId?: string | null): Promise<Folder>;

  // Tasks & Jobs
  listTasks(projectId?: number, folderId?: string): Promise<Task[]>;
  getTask(taskId: number): Promise<Task>;
  listJobs(taskId: number): Promise<Job[]>;
  getJob(jobId: number): Promise<Job>;
  updateJobStatus(jobId: number, status: JobStatus, stage?: JobStage): Promise<Job>;

  // Labels
  listLabels(projectId?: number, taskId?: number): Promise<Label[]>;

  // Frames
  getJobFrames(jobId: number): Promise<Frame[]>;
  getFrameImageUrl(jobId: number, frameIndex: number): string;

  // Annotations
  getAnnotations(jobId: number): Promise<AnnotationData>;
  saveAnnotations(jobId: number, data: AnnotationData): Promise<AnnotationData>;
}
