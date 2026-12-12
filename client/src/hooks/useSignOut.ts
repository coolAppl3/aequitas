import { useContext } from 'react';
import SignOutContext, { SignOutFunction } from '../contexts/SignOutContext';

export default function useSignOut(): SignOutFunction {
  const context = useContext<SignOutFunction | null>(SignOutContext);

  if (!context) {
    throw new Error('useSignOut must be used within a SignOutProvider.');
  }

  return context;
}
