import { ReactNode } from 'react';
import { JSX } from 'react/jsx-runtime';

type ToastMessageProps = {
  children: ReactNode;
  type: 'success' | 'error';
};

export default function ToastMessage({ children, type }: ToastMessageProps): JSX.Element {
  return (
    <div className='fixed bottom-6 left-0 right-0 mx-auto z-35 flex justify-start items-center w-fit'>
      <span
        className={`py-[1.4rem] px-2 mx-2 w-fit max-w-[32rem] rounded-pill bg-dark shadow-simple-tiny md:shadow-simple opacity-0 transition-all animate-slide-up text-sm font-medium text-center ${type === 'success' ? 'text-light' : 'text-danger'}`}
      >
        {children}
      </span>
    </div>
  );
}
