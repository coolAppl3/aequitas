import { JSX, ReactNode } from 'react';
import ToastMessageProvider from './providers/ToastMessageProvider';

type ProvidersProps = {
  children: ReactNode;
};

export default function CommonProviders({ children }: ProvidersProps): JSX.Element {
  return <ToastMessageProvider>{children}</ToastMessageProvider>;
}
