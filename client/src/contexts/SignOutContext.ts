import { createContext } from 'react';

export type SignOutFunction = () => Promise<void>;

const SignOutContext = createContext<SignOutFunction | null>(null);
export default SignOutContext;
