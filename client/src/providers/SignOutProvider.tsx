import { JSX } from 'react/jsx-runtime';
import { ReactNode, useCallback } from 'react';
import { signOutService } from '../services/authServices';
import { DisplayToastMessageFunction } from '../contexts/ToastMessageContext';
import useToastMessage from '../hooks/useToastMessage';
import useAuth from '../hooks/useAuth';
import SignOutContext from '../contexts/SignOutContext';

type SignOutProviderProps = {
  children: ReactNode;
};

export default function SignOutProvider({ children }: SignOutProviderProps): JSX.Element {
  const { authStatus, setAuthStatus } = useAuth();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();

  const signOut = useCallback(async () => {
    try {
      if (authStatus === 'unauthenticated') {
        displayToastMessage('Already signed out', 'success');
        return;
      }

      await signOutService();
      setAuthStatus('unauthenticated');

      displayToastMessage('Signed out.', 'success');
    } catch (err: unknown) {
      console.log(err);
      displayToastMessage('Failed to sign out.', 'error');
    }
  }, [authStatus, displayToastMessage, setAuthStatus]);

  return <SignOutContext value={signOut}>{children}</SignOutContext>;
}
