import { DevUiPage } from './ui';

export function App() {
  if (typeof window !== 'undefined' && window.location.pathname === '/dev/ui') {
    return <DevUiPage />;
  }

  return (
    <main>
      <h1>AcmeAI CVAT Portal</h1>
    </main>
  );
}
