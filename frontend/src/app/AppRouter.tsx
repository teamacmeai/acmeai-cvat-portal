import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import { LoginPage } from '../features/auth';
import { ProjectDetailPage, ProjectsPage } from '../features/projects';
import { AppShell } from './AppShell';
import { ProtectedRoute } from './ProtectedRoute';

function ProjectsPlaceholder() {
  return <h1>Projects</h1>;
}

function ProjectDetailPlaceholder() {
  const { id } = useParams();
  return <h1>Project {id}</h1>;
}

function JobEditorPlaceholder() {
  const { id, jobId } = useParams();
  return (
    <h1>
      Task {id} / Job {jobId}
    </h1>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:id" element={<ProjectDetailPage />} />
          <Route path="/tasks/:id/jobs/:jobId" element={<JobEditorPlaceholder />} />
        </Route>
      </Route>
      <Route path="/" element={<Navigate to="/projects" replace />} />
      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  );
}
