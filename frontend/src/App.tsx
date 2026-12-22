import { BrowserRouter } from 'react-router-dom';
import { AppRouter } from './app/AppRouter';
import { AuthProvider } from './features/auth';
import { DevUiPage } from './ui';

export function App() {
  if (typeof window !== 'undefined' && window.location.pathname === '/dev/ui') {
    return <DevUiPage />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </BrowserRouter>
  );
}
