import { ReactNode } from 'react';
import { JSX } from 'react/jsx-runtime';

type ToastMessageProps = {
  children: ReactNode;
};

export default function ToastMessage({ children }: ToastMessageProps): JSX.Element {
  return (
    <div className='fixed bottom-6 md:bottom-full md:top-9 left-0 right-0 mx-auto z-35 flex justify-start items-center w-fit'>
      <span
        className={`py-[1rem] px-2 mx-2 w-fit max-w-[32rem] rounded-pill animate-slide-up text-sm font-medium text-center liquid-glass after:rounded-pill after:-z-1`}
      >
        {children}
      </span>
    </div>
  );
}
