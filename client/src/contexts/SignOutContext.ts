import { createContext } from 'react';

export type SignOutFunction = () => void;

const SignOutContext = createContext<SignOutFunction | null>(null);
export default SignOutContext;
