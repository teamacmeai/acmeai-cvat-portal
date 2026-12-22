import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createAnnotationApi, type AnnotationApi } from '../../api';
import type { User } from '../../domain';
import { AuthContext, type AuthContextValue } from './useAuth';

export interface AuthProviderProps {
  api?: AnnotationApi;
  children: ReactNode;
}

export function AuthProvider({ api: providedApi, children }: AuthProviderProps) {
  const api = useMemo(() => providedApi ?? createAnnotationApi(), [providedApi]);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [api]);

  const login = useCallback(
    async (username: string, password: string): Promise<User> => {
      const loggedInUser = await api.login(username, password);
      setUser(loggedInUser);
      return loggedInUser;
    },
    [api],
  );

  const logout = useCallback(async (): Promise<void> => {
    await api.logout();
    setUser(null);
  }, [api]);

  const value = useMemo<AuthContextValue>(
    () => ({ api, user, isLoading, login, logout }),
    [api, user, isLoading, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
