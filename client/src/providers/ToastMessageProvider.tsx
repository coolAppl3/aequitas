import { JSX, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import ToastMessage from '../components/ToastMessage/ToastMessage';
import ToastMessageContext from '../contexts/ToastMessageContext';

type ToastMessageProviderProps = {
  children: ReactNode;
};

export default function ToastMessageProvider({
  children,
}: ToastMessageProviderProps): JSX.Element {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [type, setType] = useState<'success' | 'error'>('success');
  const [popupKey, setToastKey] = useState<number>(0);

  const displayToastMessage = useCallback((message: string, type: 'success' | 'error') => {
    setMessage(message);
    setType(type);
    setIsVisible(true);
    setToastKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const timeoutId: number = setTimeout(() => {
      setIsVisible(false);
      setMessage('');
      setType('success');
    }, 2000);

    return () => clearTimeout(timeoutId);
  });

  return (
    <ToastMessageContext value={displayToastMessage}>
      {children}

      {isVisible && (
        <ToastMessage
          key={popupKey}
          type={type}
        >
          {message}
        </ToastMessage>
      )}
    </ToastMessageContext>
  );
}
