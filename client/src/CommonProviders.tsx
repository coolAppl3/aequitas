import { JSX, ReactNode } from 'react';

type ProvidersProps = {
  children: ReactNode;
};

export default function CommonProviders({ children }: ProvidersProps): JSX.Element {
  return <>{children}</>;
}
