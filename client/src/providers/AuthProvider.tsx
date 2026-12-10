import { JSX } from 'react/jsx-runtime';
import AuthContext, { AuthContextType, AuthStatus } from '../contexts/AuthContext';
import { ReactNode, useEffect, useMemo, useState } from 'react';

type AuthProviderProps = {
  children: ReactNode;
};

export default function AuthProvider({ children }: AuthProviderProps): JSX.Element {
  // temporarily set like this - should be 'loading'
  const [authStatus, setAuthStatus] = useState<AuthStatus>('unauthenticated');

  // TODO: continue implementation

  const contextValue: AuthContextType = useMemo(
    () => ({ authStatus, setAuthStatus }),
    [authStatus]
  );

  return <AuthContext value={contextValue}>{children}</AuthContext>;
}
