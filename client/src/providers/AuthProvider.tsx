import { JSX } from 'react/jsx-runtime';
import AuthContext, { AuthContextType, AuthStatus } from '../contexts/AuthContext';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { validateAuthSessionService } from '../services/authServices';
import { CanceledError } from 'axios';

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  const [authStatus, setAuthStatus] = useState<AuthStatus>('loading');

  useEffect(() => {
    const abortController: AbortController = new AbortController();

    const validateAuthSession = async () => {
      try {
        const { isValidAuthSession } = (
          await validateAuthSessionService(abortController.signal)
        ).data;
        isValidAuthSession ? setAuthStatus('authenticated') : setAuthStatus('unauthenticated');
      } catch (err: unknown) {
        if (err instanceof CanceledError) {
          return;
        }

        setAuthStatus('unauthenticated');
      }
    };

    validateAuthSession();
    return () => abortController.abort();
  }, []);

  const contextValue: AuthContextType = useMemo(
    () => ({ authStatus, setAuthStatus }),
    [authStatus]
  );

  return <AuthContext value={contextValue}>{children}</AuthContext>;
}
