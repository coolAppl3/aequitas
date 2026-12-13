import { JSX, ReactNode } from 'react';
import ToastMessageProvider from './providers/ToastMessageProvider';
import SignOutProvider from './providers/SignOutProvider';
import ConfirmModalProvider from './providers/ConfirmModalProvider';

type ProvidersProps = {
  children: ReactNode;
};

export default function CommonProviders({ children }: ProvidersProps): JSX.Element {
  return (
    <ToastMessageProvider>
      <SignOutProvider>
        <ConfirmModalProvider>{children}</ConfirmModalProvider>
      </SignOutProvider>
    </ToastMessageProvider>
  );
}
