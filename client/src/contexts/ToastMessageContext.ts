import { createContext } from 'react';

export type DisplayToastMessageFunction = (message: string) => void;

const ToastMessageContext = createContext<DisplayToastMessageFunction | null>(null);
export default ToastMessageContext;
