import { createContext } from 'react';

export type DisplayToastMessageFunction = (message: string, type: 'success' | 'error') => void;

const ToastMessageContext = createContext<DisplayToastMessageFunction | null>(null);
export default ToastMessageContext;
