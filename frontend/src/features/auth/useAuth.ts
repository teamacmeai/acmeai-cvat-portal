import { createContext, useContext } from 'react';
import type { AnnotationApi } from '../../api';
import type { User } from '../../domain';

export interface AuthContextValue {
  api: AnnotationApi;
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
