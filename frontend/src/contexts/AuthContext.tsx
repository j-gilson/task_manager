import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  getCurrentSession,
  isMockAuthConfigured,
  onAuthStateChange,
  signInWithEmail,
  signOutCurrentUser,
  signUpWithEmail,
} from '../services/authService';
import { AuthContext } from './authContextValue';
import type { AuthContextValue, SignInInput, SignUpInput } from './authContextValue';

interface AuthProviderProps {
  children: ReactNode;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Não foi possível concluir a operação.';
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthContextValue['session']>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSession() {
      if (!isMockAuthConfigured) {
        setLoading(false);
        return;
      }

      try {
        const currentSession = await getCurrentSession();
        if (isMounted) {
          setSession(currentSession);
        }
      } catch (error) {
        if (isMounted) {
          setAuthError(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadSession();

    const {
      data: { subscription },
    } = onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (input: SignInInput) => {
    setAuthError(null);
    const data = await signInWithEmail(input);
    setSession(data.session);
  }, []);

  const signUp = useCallback(async (input: SignUpInput) => {
    setAuthError(null);
    const data = await signUpWithEmail(input);
    setSession(data.session);
    return Boolean(data.session);
  }, []);

  const signOut = useCallback(async () => {
    setAuthError(null);
    await signOutCurrentUser();
    setSession(null);
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      authError,
      isAuthenticated: Boolean(session),
      isConfigured: isMockAuthConfigured,
      signIn,
      signUp,
      signOut,
      clearAuthError,
    }),
    [authError, clearAuthError, loading, session, signIn, signOut, signUp],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
