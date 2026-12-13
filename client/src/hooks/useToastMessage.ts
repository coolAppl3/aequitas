import { useContext } from 'react';
import ToastMessageContext, {
  DisplayToastMessageFunction,
} from '../contexts/ToastMessageContext';

export default function useToastMessage(): DisplayToastMessageFunction {
  const context = useContext<DisplayToastMessageFunction | null>(ToastMessageContext);

  if (!context) {
    throw new Error('useToastMessage must be used within a ToastMessageProvider.');
  }

  return context;
}
